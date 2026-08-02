import { getSession, generateRefreshToken, signToken, setSessionCookie } from './jwt'
import { UnauthorizedError, ForbiddenError } from './errors'
import { prisma } from '@/lib/prisma'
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

export async function createSession(userId: string, userAgent?: string, ipAddress?: string) {
  const refreshToken = generateRefreshToken()

  await prisma.session.create({
    data: {
      userId,
      refreshToken,
      userAgent: userAgent || null,
      ipAddress: ipAddress || null,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  return refreshToken
}

export async function rotateRefreshToken(oldRefreshToken: string) {
  const existing = await prisma.session.findUnique({
    where: { refreshToken: oldRefreshToken },
    include: { user: true },
  })

  if (!existing || existing.expiresAt < new Date()) {
    return null
  }

  const newRefreshToken = generateRefreshToken()

  await prisma.session.update({
    where: { id: existing.id },
    data: { refreshToken: newRefreshToken },
  })

  const token = await signToken({
    userId: existing.user.id,
    email: existing.user.email,
    role: existing.user.role,
    name: existing.user.name,
    organizationId: existing.user.organizationId,
  })

  await setSessionCookie(token)

  return { token, refreshToken: newRefreshToken, user: existing.user }
}

export async function listSessions(userId: string) {
  return prisma.session.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      userAgent: true,
      ipAddress: true,
      createdAt: true,
      expiresAt: true,
    },
  })
}

export async function revokeSession(sessionId: string, userId: string) {
  await prisma.session.deleteMany({
    where: { id: sessionId, userId },
  })
}

export async function revokeAllSessions(userId: string, excludeSessionId?: string) {
  const where = excludeSessionId ? { userId, id: { not: excludeSessionId } } : { userId }

  await prisma.session.deleteMany({ where })
}
