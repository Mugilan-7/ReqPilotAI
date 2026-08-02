import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, signToken, setSessionCookie, createSession } from '@/lib/auth'
import {
  handleAuthError,
  InvalidCredentialsError,
  UserNotFoundError,
  WrongPasswordError,
} from '@/lib/auth/errors'
import { loginSchema } from '@/lib/validations/auth'
import { rateLimit } from '@/lib/rate-limit'

const IS_DEV = process.env.NODE_ENV !== 'production'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const rl = rateLimit({ interval: 60 * 1000, maxRequests: 10, key: `login:${ip}` })
    if (!rl.allowed) {
      return Response.json(
        { success: false, error: 'Too many requests. Try again later.' },
        { status: 429 },
      )
    }

    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 },
      )
    }

    const { email: rawEmail, password } = parsed.data
    const email = rawEmail.toLowerCase().trim()

    if (IS_DEV) console.log('[AUTH] Email lookup:', email)

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      if (IS_DEV) console.log('[AUTH] User not found:', email)
      throw new UserNotFoundError()
    }
    if (!user.passwordHash) {
      if (IS_DEV) console.log('[AUTH] No password hash for user:', email)
      throw new InvalidCredentialsError()
    }
    if (IS_DEV) console.log('[AUTH] User found:', user.id, user.email)

    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) {
      if (IS_DEV) console.log('[AUTH] Password mismatch for user:', email)
      throw new WrongPasswordError()
    }
    if (IS_DEV) console.log('[AUTH] Password matched')

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      organizationId: user.organizationId,
    })
    if (IS_DEV) console.log('[AUTH] JWT generated')

    await setSessionCookie(token)

    const userAgent = req.headers.get('user-agent') || undefined
    await createSession(user.id, userAgent, ip)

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
