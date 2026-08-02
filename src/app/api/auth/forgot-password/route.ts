import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateResetToken } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'
import { forgotPasswordSchema } from '@/lib/validations/auth'
import { rateLimit } from '@/lib/rate-limit'
import { sendPasswordResetEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const rl = rateLimit({ interval: 60 * 1000, maxRequests: 3, key: `forgot-password:${ip}` })
    if (!rl.allowed) {
      return Response.json(
        { success: false, error: 'Too many requests. Try again later.' },
        { status: 429 },
      )
    }

    const body = await req.json()
    const parsed = forgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 },
      )
    }

    const { email } = parsed.data

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return Response.json({
        success: true,
        message: 'If an account exists, you will receive a password reset email.',
      })
    }

    const resetToken = generateResetToken()
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000)

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExp },
    })

    await sendPasswordResetEmail(email, resetToken)

    return Response.json({
      success: true,
      message: 'If an account exists, you will receive a password reset email.',
    })
  } catch (error) {
    return handleAuthError(error)
  }
}
