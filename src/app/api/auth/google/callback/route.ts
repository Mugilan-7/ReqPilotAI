import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signToken, setSessionCookie, createSession } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'
import { buildAppUrl } from '@/lib/app-url'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error) {
      return Response.redirect(new URL('/login?error=google_auth_denied', req.url))
    }

    if (!code) {
      return Response.redirect(new URL('/login?error=google_auth_failed', req.url))
    }

    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    const redirectUri = buildAppUrl('/api/auth/google/callback', req.url)

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId!,
        client_secret: clientSecret!,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    if (!tokenRes.ok) {
      return Response.redirect(new URL('/login?error=google_token_exchange_failed', req.url))
    }

    const tokenData = await tokenRes.json()
    const { access_token } = tokenData

    const userinfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    })

    if (!userinfoRes.ok) {
      return Response.redirect(new URL('/login?error=google_userinfo_failed', req.url))
    }

    const userinfo = await userinfoRes.json()
    const { email, name, sub: googleId, picture } = userinfo

    if (!email) {
      return Response.redirect(new URL('/login?error=google_no_email', req.url))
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

    return Response.redirect(new URL('/dashboard', req.url))
  } catch (error) {
    return handleAuthError(error)
  }
}
