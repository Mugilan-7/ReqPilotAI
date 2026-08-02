import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { handleAuthError, UnauthorizedError } from '@/lib/auth/errors'

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req)
    if (!session) throw new UnauthorizedError()

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        organizationId: true,
        organization: { select: { id: true, name: true, slug: true } },
      },
    })

    if (!user) throw new UnauthorizedError()

    return Response.json({ success: true, data: user })
  } catch (error) {
    return handleAuthError(error)
  }
}
