import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { handleAuthError, InvalidTokenError } from '@/lib/auth/errors'
import { resetPasswordSchema } from '@/lib/validations/auth'
import { rateLimit } from '@/lib/rate-limit'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const rl = rateLimit({ interval: 60 * 1000, maxRequests: 5, key: `reset-password:${ip}` })
    if (!rl.allowed) {
      return Response.json(
        { success: false, error: 'Too many requests. Try again later.' },
        { status: 429 },
      )
    }

    const body = await req.json()
    const parsed = resetPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 },
      )
    }

    const { email, token, password } = parsed.data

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
