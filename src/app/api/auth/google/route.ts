import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signToken, setSessionCookie, createSession } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'
import { googleLoginSchema } from '@/lib/validations/auth'
import { buildAppUrl } from '@/lib/app-url'

const IS_DEV = process.env.NODE_ENV !== 'production'

function isPlaceholder(val: string | undefined) {
  return (
    !val || val.startsWith('your-') || val === 'your-google-client-id.apps.googleusercontent.com'
  )
}

export async function GET(req: NextRequest) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID
    const redirectUri = buildAppUrl('/api/auth/google/callback', req.url)

    if (isPlaceholder(clientId)) {
      if (!IS_DEV) {
        return Response.json(
          { success: false, error: 'Google OAuth is not configured' },
          { status: 501 },
        )
      }

      const googleEmail = req.nextUrl.searchParams.get('demo_email') || 'demo.google.user@gmail.com'
      const googleName = req.nextUrl.searchParams.get('demo_name') || 'Google Demo User'

      let user = await prisma.user.findFirst({
        where: { OR: [{ googleId: 'demo-google-id' }, { email: googleEmail }] },
      })

      if (!user) {
        let org = await prisma.organization.findFirst({ where: { slug: 'default' } })
        if (!org) {
          org = await prisma.organization.create({
            data: { name: 'My Organization', slug: 'default' },
          })
        }
        user = await prisma.user.create({
          data: {
            email: googleEmail,
            name: googleName,
            googleId: 'demo-google-id',
            organizationId: org.id,
          },
        })
      }

      const token = await signToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        organizationId: user.organizationId,
      })
      await setSessionCookie(token)
      const userAgent = req.headers.get('user-agent') || undefined
      const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || undefined
      await createSession(user.id, userAgent, ip)

      const redirectTarget = req.nextUrl.searchParams.get('redirect') || '/dashboard'
      return Response.redirect(new URL(redirectTarget, req.url))
    }

    const params = new URLSearchParams({
      client_id: clientId!,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
    })

    return Response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
  } catch (error) {
    return handleAuthError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = googleLoginSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 },
      )
    }

    const { credential } = parsed.data

    const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`)
    if (!googleRes.ok) {
      return Response.json({ success: false, error: 'Invalid Google credential' }, { status: 401 })
    }

    const googleData = await googleRes.json()
    const { email, name, sub: googleId, picture } = googleData

    if (!email) {
      return Response.json(
        { success: false, error: 'Google account must have an email address' },
        { status: 400 },
      )
    }

    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId }, { email }] },
    })

    if (user) {
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId, avatarUrl: user.avatarUrl || picture },
        })
      }
    } else {
      let org = await prisma.organization.findFirst({ where: { slug: 'default' } })
      if (!org) {
        org = await prisma.organization.create({
          data: { name: 'My Organization', slug: 'default' },
        })
      }
      user = await prisma.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          googleId,
          avatarUrl: picture,
          organizationId: org.id,
        },
      })
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      organizationId: user.organizationId,
    })

    await setSessionCookie(token)

    const userAgent = req.headers.get('user-agent') || undefined
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || undefined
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
