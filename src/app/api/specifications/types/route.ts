import { requireAuth } from '@/lib/auth/session'
import { SPECIFICATION_TYPES, SPECIFICATION_TOTAL } from '@/lib/specifications/registry'

export async function GET() {
  try {
    await requireAuth()
    return Response.json({
      success: true,
      data: {
        total: SPECIFICATION_TOTAL,
        types: SPECIFICATION_TYPES,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}
