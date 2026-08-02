import { NextRequest } from 'next/server'
import { requireAuth, listSessions, revokeSession, revokeAllSessions } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'

export async function GET() {
  try {
    const session = await requireAuth()
    const sessions = await listSessions(session.userId)
    return Response.json({ success: true, data: sessions })
  } catch (error) {
    return handleAuthError(error)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { sessionId, all } = await req.json().catch(() => ({}))

    if (all) {
      await revokeAllSessions(session.userId)
      return Response.json({ success: true, message: 'All sessions revoked' })
    }

    if (!sessionId) {
      return Response.json({ success: false, error: 'Session ID is required' }, { status: 400 })
    }

    await revokeSession(sessionId, session.userId)
    return Response.json({ success: true, message: 'Session revoked' })
  } catch (error) {
    return handleAuthError(error)
  }
}
