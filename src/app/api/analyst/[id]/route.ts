import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getAnalysis, AnalystNotFoundError, AnalystForbiddenError } from '@/lib/ai/analyst'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const result = await getAnalysis(id, session.userId)
    return Response.json({ success: true, data: result })
  } catch (err) {
    if (err instanceof AnalystNotFoundError) {
      return Response.json({ success: false, error: 'Analysis session not found' }, { status: 404 })
    }
    if (err instanceof AnalystForbiddenError) {
      return Response.json({ success: false, error: 'Access denied' }, { status: 403 })
    }
    return Response.json({ success: false, error: 'Failed to load analysis' }, { status: 500 })
  }
}
