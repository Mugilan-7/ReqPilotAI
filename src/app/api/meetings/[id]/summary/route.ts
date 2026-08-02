import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'

const SYSTEM_PROMPT = `You are a meeting summarizer. Generate a concise meeting summary with:
1. **Overview** (1-2 sentences)
2. **Key Topics** (bullet list)
3. **Decisions Made** (bullet list)
4. **Action Items** (bullet list with [ ] for checkboxes)

Use markdown formatting. Be specific and factual based only on the transcript.`

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
      include: {
        transcripts: {
          orderBy: { createdAt: 'asc' },
          select: { role: true, content: true },
        },
      },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const userMessages = meeting.transcripts
      .filter((m: { role: string; content: string }) => m.role === 'user')
      .map((m: { role: string; content: string }) => m.content)
    const allText = meeting.transcripts
      .map((m: { role: string; content: string }) => `[${m.role.toUpperCase()}] ${m.content}`)
      .join('\n')
    const totalWords = allText.split(/\s+/).filter(Boolean).length

    let summary: string

    if (!hasGeminiKey()) {
      return Response.json(
        { success: false, error: 'Gemini API is not configured.' },
        { status: 503 },
      )
    }

    const transcriptText = allText || 'No conversation recorded.'
    const prompt = `Meeting duration: ${Math.floor(meeting.duration / 60)}m ${meeting.duration % 60}s\n\nTranscript:\n${transcriptText}`

    try {
      summary = await callGemini(prompt, SYSTEM_PROMPT)
    } catch (err) {
      const geminiErr = geminiErrorResponse(err)
      if (geminiErr)
        return Response.json(
          { success: false, error: geminiErr.message },
          { status: geminiErr.status },
        )
      return Response.json({ success: false, error: 'Failed to generate summary' }, { status: 500 })
    }

    if (!summary) {
      summary = 'Summary could not be generated.'
    }

    await prisma.meeting.update({
      where: { id },
      data: { summary },
    })

    return Response.json({
      success: true,
      data: {
        summary,
        stats: {
          totalMessages: meeting.transcripts.length,
          userMessages: userMessages.length,
          totalWords,
          duration: meeting.duration,
        },
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to generate summary' }, { status: 500 })
  }
}
