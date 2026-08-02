import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { startAnalysis, listAnalyses } from '@/lib/ai/analyst'
import { geminiErrorResponse } from '@/lib/ai/gemini'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = req.nextUrl
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20')))

    const result = await listAnalyses(session.userId, page, limit)
    return Response.json({ success: true, ...result })
  } catch {
    return Response.json({ success: false, error: 'Failed to load analyses' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()

    if (
      !body.projectIdea ||
      typeof body.projectIdea !== 'string' ||
      body.projectIdea.trim().length < 10
    ) {
      return Response.json(
        { success: false, error: 'Project idea must be at least 10 characters' },
        { status: 400 },
      )
    }

    const result = await startAnalysis(session.userId, {
      projectIdea: body.projectIdea.trim(),
      projectId: typeof body.projectId === 'string' && body.projectId ? body.projectId : undefined,
    })

    return Response.json({ success: true, data: result })
  } catch (err) {
    const geminiErr = geminiErrorResponse(err)
    if (geminiErr)
      return Response.json(
        { success: false, error: geminiErr.message },
        { status: geminiErr.status },
      )
    return Response.json({ success: false, error: 'Failed to start analysis' }, { status: 500 })
  }
}
