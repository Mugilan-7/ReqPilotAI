import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'

const SYSTEM_PROMPT = `You are an expert Business Analyst AI assistant at ReqPilot AI.
Help the user refine their project idea and gather software requirements.
Keep answers focused and helpful. You may use markdown, tables, and lists.
Ask at most one clarifying question when the request is ambiguous.
Do not invent facts about the user's project.`

const SUGGEST_PROMPT = `Based on the conversation below, suggest 3 short follow-up questions the user might want to ask next.

Return ONLY a valid JSON array of strings, like: ["Question one?", "Question two?", "Question three?"]

Conversation:
<conversation>`

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: 'asc' },
      include: {
        conversation: { select: { userId: true } },
      },
    })

    if (messages.length > 0 && messages[0].conversation.userId !== session.userId) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 403 })
    }

    return Response.json({ success: true, data: messages })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const { content } = await req.json()

    if (!content || !content.trim()) {
      return Response.json(
        { success: false, error: 'Message content is required' },
        { status: 400 },
      )
    }

    const chat = await prisma.conversation.findFirst({
      where: { id, userId: session.userId },
    })

    if (!chat) {
      return Response.json({ success: false, error: 'Chat not found' }, { status: 404 })
    }

    if (!hasGeminiKey()) {
      return Response.json(
        { success: false, error: 'AI service is not configured.' },
        { status: 503 },
      )
    }

    const userMessage = await prisma.message.create({
      data: { role: 'user', content, conversationId: id },
    })

    if (chat.title === 'New Chat') {
      const newTitle = content.length > 50 ? content.slice(0, 50) + '...' : content
      await prisma.conversation.update({ where: { id }, data: { title: newTitle } })
    }

    const history = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: 'asc' },
      take: 20,
      select: { role: true, content: true },
    })

    const transcript = history.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n')

    let assistantContent: string
    try {
      assistantContent = await callGemini(transcript, SYSTEM_PROMPT)
    } catch (err) {
      const geminiErr = geminiErrorResponse(err)
      if (geminiErr)
        return Response.json(
          { success: false, error: geminiErr.message },
          { status: geminiErr.status },
        )
      return Response.json({ success: false, error: 'Failed to send message' }, { status: 500 })
    }

    const assistantMessage = await prisma.message.create({
      data: { role: 'assistant', content: assistantContent, conversationId: id },
    })

    const suggestedQuestions = await generateSuggestedQuestions(history)

    return Response.json({
      success: true,
      data: {
        userMessage,
        assistantMessage,
        suggestedQuestions,
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to send message' }, { status: 500 })
  }
}

async function generateSuggestedQuestions(
  history: { role: string; content: string }[],
): Promise<string[]> {
  if (!hasGeminiKey() || history.length === 0) return []
  try {
    const transcript = history.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n')
    const raw = await callGemini(
      SUGGEST_PROMPT.replace('<conversation>', transcript),
      'You are a helpful assistant that returns only valid JSON.',
    )
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((s) => typeof s === 'string' && s.trim()).slice(0, 5)
    }
    return []
  } catch {
    return []
  }
}
