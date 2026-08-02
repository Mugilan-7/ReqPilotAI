import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { handleAuthError, EmailInUseError } from '@/lib/auth/errors'
import { signupSchema } from '@/lib/validations/auth'
import { rateLimit } from '@/lib/rate-limit'

const IS_DEV = process.env.NODE_ENV !== 'production'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const rl = rateLimit({ interval: 60 * 1000, maxRequests: 5, key: `signup:${ip}` })
    if (!rl.allowed) {
      return Response.json(
        { success: false, error: 'Too many requests. Try again later.' },
        { status: 429 },
      )
    }

    const body = await req.json()
    const parsed = signupSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 },
      )
    }

    const { email: rawEmail, password, name } = parsed.data
    const email = rawEmail.toLowerCase().trim()

    if (IS_DEV) console.log('[SIGNUP] Creating user:', email)

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) throw new EmailInUseError()

    const passwordHash = await hashPassword(password)

    let org = await prisma.organization.findFirst({ where: { slug: 'default' } })
    if (!org) {
      org = await prisma.organization.create({
        data: { name: 'My Organization', slug: 'default' },
      })
      if (IS_DEV) console.log('[SIGNUP] Created default organization:', org.id)
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: name || null,
        passwordHash,
        organizationId: org.id,
      },
    })
    if (IS_DEV) console.log('[SIGNUP] User created:', user.id, user.email)

    return Response.json({ success: true }, { status: 201 })
  } catch (error) {
    return handleAuthError(error)
  }
}
