import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { InvalidTokenError, handleAuthError } from '@/lib/auth/errors'

export async function POST(req: NextRequest) {
  try {
    const { email, token, password } = await req.json()

    if (!email || !token || !password) {
      return Response.json(
        { success: false, error: 'Email, token, and password are required' },
        { status: 400 },
      )
    }

    if (password.length < 8) {
      return Response.json(
        { success: false, error: 'Password must be at least 8 characters' },
        { status: 400 },
      )
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !user.resetToken || !user.resetTokenExp) throw new InvalidTokenError()

    if (user.resetToken !== token) throw new InvalidTokenError()
    if (user.resetTokenExp < new Date()) throw new InvalidTokenError()

    const passwordHash = await hashPassword(password)
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExp: null },
    })

    return Response.json({
      success: true,
      message: 'Password has been reset successfully.',
    })
  } catch (error) {
    return handleAuthError(error)
  }
}
