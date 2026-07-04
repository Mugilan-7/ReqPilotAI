import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, signToken, setSessionCookie } from '@/lib/auth'
import { InvalidCredentialsError, handleAuthError } from '@/lib/auth/errors'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return Response.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 },
      )
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !user.passwordHash) throw new InvalidCredentialsError()

    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) throw new InvalidCredentialsError()

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      organizationId: user.organizationId,
    })

    await setSessionCookie(token)

    return Response.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
    })
  } catch (error) {
    return handleAuthError(error)
  }
}
