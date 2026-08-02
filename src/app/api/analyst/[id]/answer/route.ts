import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth'
import {
  answerQuestion,
  AnalystNotFoundError,
  AnalystForbiddenError,
  AnalystCompleteError,
} from '@/lib/ai/analyst'
import { geminiErrorResponse } from '@/lib/ai/gemini'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const body = await req.json()
    if (!body.answer || typeof body.answer !== 'string' || !body.answer.trim()) {
      return Response.json({ success: false, error: 'Answer is required' }, { status: 400 })
    }

    const result = await answerQuestion(id, session.userId, body.answer.trim())
    return Response.json({ success: true, data: result })
  } catch (err) {
    if (err instanceof AnalystNotFoundError) {
      return Response.json({ success: false, error: 'Analysis session not found' }, { status: 404 })
    }
    if (err instanceof AnalystForbiddenError) {
      return Response.json({ success: false, error: 'Access denied' }, { status: 403 })
    }
    if (err instanceof AnalystCompleteError) {
      return Response.json(
        { success: false, error: 'Analysis is already complete' },
        { status: 400 },
      )
    }
    const geminiErr = geminiErrorResponse(err)
    if (geminiErr)
      return Response.json(
        { success: false, error: geminiErr.message },
        { status: geminiErr.status },
      )
    return Response.json({ success: false, error: 'Failed to process answer' }, { status: 500 })
  }
}
