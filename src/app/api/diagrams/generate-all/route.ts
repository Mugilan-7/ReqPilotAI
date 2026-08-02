import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/session'
import { generateAllDiagrams, DiagramError } from '@/lib/diagrams/service'
import { tryAcquireInflight, releaseInflight } from '@/lib/ai/inflight'

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    const { projectId, retryFailed } = (await req.json()) as {
      projectId: string
      retryFailed?: boolean
    }

    if (!projectId) {
      return Response.json({ success: false, error: 'projectId is required' }, { status: 400 })
    }

    const inflightKey = `diagram-all:${projectId}`
    if (!tryAcquireInflight(inflightKey)) {
      return Response.json(
        {
          success: false,
          error: 'Diagrams for this project are already being generated. Please wait.',
        },
        { status: 409 },
      )
    }

    try {
      const result = await generateAllDiagrams(session, projectId, {
        concurrency: 1,
        retryFailed: retryFailed !== false,
      })

      return Response.json({ success: true, data: result })
    } finally {
      releaseInflight(inflightKey)
    }
  } catch (err) {
    if (err instanceof DiagramError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json(
      { success: false, error: `Failed to generate diagrams: ${message}` },
      { status: 500 },
    )
  }
}
