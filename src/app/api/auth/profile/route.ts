import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, hashPassword, verifyPassword } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { name, avatarUrl, currentPassword, newPassword } = await req.json()

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl

    if (newPassword) {
      if (!currentPassword) {
        return Response.json(
          { success: false, error: 'Current password is required to set a new password' },
          { status: 400 },
        )
      }
      const user = await prisma.user.findUnique({ where: { id: session.userId } })
      if (!user?.passwordHash || !(await verifyPassword(currentPassword, user.passwordHash))) {
        return Response.json(
          { success: false, error: 'Current password is incorrect' },
          { status: 400 },
        )
      }
      updateData.passwordHash = await hashPassword(newPassword)
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    })

    return Response.json({ success: true, data: user })
  } catch (error) {
    return handleAuthError(error)
  }
}
