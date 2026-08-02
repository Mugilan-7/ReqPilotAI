import { connectToDatabase } from '@/lib/mongodb'

export async function GET() {
  const status: Record<string, unknown> = {
    server: 'running',
    timestamp: new Date().toISOString(),
    node: process.version,
    environment: process.env.NODE_ENV || 'development',
  }

  const dbUrl = process.env.MONGODB_URI || ''
  status.database_kind = 'mongodb'
  status.database_configured = dbUrl.length > 0

  try {
    const { db } = await connectToDatabase()
    await db.command({ ping: 1 })
    status.database = 'connected'
    status.mongodb = 'ok'

    try {
      const userCount = await db.collection('users').countDocuments()
      status.database_users = userCount
    } catch {
      status.database_users = 'unknown'
    }
  } catch (error: unknown) {
    status.database = 'disconnected'
    status.mongodb = 'error'
    const err = error as Record<string, unknown>
    status.database_error_message = err?.message || String(error)
    if (err?.stack) {
      status.database_error_stack = (err.stack as string).split('\n').slice(0, 3).join('; ')
    }
  }

  const httpStatus = status.database === 'connected' ? 200 : 503
  return Response.json(status, { status: httpStatus })
}
