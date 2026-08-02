import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'

const SYSTEM_PROMPT = `You are an AI meeting participant having a voice conversation about software requirements.
Keep responses concise and conversational (1-3 sentences). Speak naturally as if in a meeting.
Do not use markdown, lists, or formatting. Stay on topic and be helpful.`

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
      include: {
        transcripts: {
          orderBy: { createdAt: 'asc' },
          take: 20,
        },
      },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    if (!hasGeminiKey()) {
      return Response.json(
        { success: false, error: 'Gemini API is not configured.' },
        { status: 503 },
      )
    }

    const transcriptHistory = meeting.transcripts
      .map((t: { role: string; content: string }) => `${t.role.toUpperCase()}: ${t.content}`)
      .join('\n')

    let aiContent: string
    try {
      if (!transcriptHistory) {
        const body = await req.json().catch(() => ({}))
        const latest = typeof body?.content === 'string' ? body.content : 'Hello'
        aiContent = await callGemini(`The user just said: ${latest}`, SYSTEM_PROMPT)
      } else {
        aiContent = await callGemini(transcriptHistory, SYSTEM_PROMPT)
      }
    } catch (err) {
      const geminiErr = geminiErrorResponse(err)
      if (geminiErr)
        return Response.json(
          { success: false, error: geminiErr.message },
          { status: geminiErr.status },
        )
      return Response.json(
        { success: false, error: 'Failed to generate AI response' },
        { status: 500 },
      )
    }

    if (!aiContent) {
      aiContent = "I've noted your input. Let's continue."
    }

    const saved = await prisma.meetingTranscript.create({
      data: { role: 'assistant', content: aiContent, meetingId: id },
    })

    return Response.json({
      success: true,
      data: { id: saved.id, role: saved.role, content: saved.content, createdAt: saved.createdAt },
    })
  } catch {
    return Response.json(
      { success: false, error: 'Failed to generate AI response' },
      { status: 500 },
    )
  }
}
