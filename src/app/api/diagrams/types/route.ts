import { requireAuth } from '@/lib/auth/session'
import { DIAGRAM_TYPES, DIAGRAM_TOTAL } from '@/lib/diagrams/registry'

export async function GET() {
  try {
    await requireAuth()
    return Response.json({
      success: true,
      data: {
        total: DIAGRAM_TOTAL,
        types: DIAGRAM_TYPES,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}
