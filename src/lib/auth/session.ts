import { getSession } from './jwt'
import { UnauthorizedError, ForbiddenError } from './errors'
import type { UserRole } from '@/types'

export async function requireAuth() {
  const session = await getSession()
  if (!session) throw new UnauthorizedError()
  return session
}

export async function requireRole(...roles: UserRole[]) {
  const session = await requireAuth()
  if (!roles.includes(session.role)) throw new ForbiddenError()
  return session
}

export async function optionalAuth() {
  try {
    return await requireAuth()
  } catch {
    return null
  }
}
