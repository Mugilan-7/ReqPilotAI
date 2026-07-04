import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateResetToken } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email) {
      return Response.json({ success: false, error: 'Email is required' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    // Always return success to prevent email enumeration
    if (!user) {
      return Response.json({
        success: true,
        message: 'If an account exists, you will receive a password reset email.',
      })
    }

    const resetToken = generateResetToken()
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExp },
    })

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}&email=${email}`

    // In production, send email via Resend/SendGrid/etc.
    console.log(`[DEV] Password reset link: ${resetUrl}`)

    return Response.json({
      success: true,
      message: 'If an account exists, you will receive a password reset email.',
    })
  } catch (error) {
    return handleAuthError(error)
  }
}
