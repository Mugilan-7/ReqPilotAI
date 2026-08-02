import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/session'
import { generateDiagram, DiagramError } from '@/lib/diagrams/service'
import { tryAcquireInflight, releaseInflight } from '@/lib/ai/inflight'

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    const { diagramType, projectId, type } = (await req.json()) as {
      diagramType?: string
      projectId: string
      type?: string
    }

    const dType = diagramType || type
    if (!dType) {
      return Response.json({ success: false, error: 'diagramType is required' }, { status: 400 })
    }
    if (!projectId) {
      return Response.json({ success: false, error: 'projectId is required' }, { status: 400 })
    }

    const inflightKey = `diagram:${projectId}:${dType}`
    if (!tryAcquireInflight(inflightKey)) {
      return Response.json(
        { success: false, error: 'This diagram is already being generated. Please wait.' },
        { status: 409 },
      )
    }

    try {
      const saved = await generateDiagram(session, projectId, dType)
      return Response.json({ success: true, data: saved })
    } finally {
      releaseInflight(inflightKey)
    }
  } catch (err) {
    if (err instanceof DiagramError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json(
      { success: false, error: `Failed to generate diagram: ${message}` },
      { status: 500 },
    )
  }
}
