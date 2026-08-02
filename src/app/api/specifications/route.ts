import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/session'
import { listSpecifications, SpecificationError } from '@/lib/specifications/service'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const projectId = searchParams.get('projectId') ?? undefined

    const result = await listSpecifications(session, projectId)

    return Response.json({ success: true, data: result })
  } catch (err) {
    if (err instanceof SpecificationError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}
