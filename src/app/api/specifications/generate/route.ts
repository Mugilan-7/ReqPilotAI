import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/session'
import { generateSpecification, SpecificationError } from '@/lib/specifications/service'
import { tryAcquireInflight, releaseInflight } from '@/lib/ai/inflight'

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    const { specificationType, projectId, type } = (await req.json()) as {
      specificationType?: string
      projectId: string
      type?: string
    }

    const specType = specificationType || type
    if (!specType) {
      return Response.json(
        { success: false, error: 'specificationType is required' },
        { status: 400 },
      )
    }
    if (!projectId) {
      return Response.json({ success: false, error: 'projectId is required' }, { status: 400 })
    }

    const inflightKey = `spec:${projectId}:${specType}`
    if (!tryAcquireInflight(inflightKey)) {
      return Response.json(
        { success: false, error: 'This specification is already being generated. Please wait.' },
        { status: 409 },
      )
    }

    try {
      const saved = await generateSpecification(session, projectId, specType)
      return Response.json({ success: true, data: saved })
    } finally {
      releaseInflight(inflightKey)
    }
  } catch (err) {
    if (err instanceof SpecificationError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json(
      { success: false, error: `Failed to generate specification: ${message}` },
      { status: 500 },
    )
  }
}
