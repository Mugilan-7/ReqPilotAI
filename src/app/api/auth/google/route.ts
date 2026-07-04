import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signToken, setSessionCookie } from '@/lib/auth'
import { handleAuthError } from '@/lib/auth/errors'

export async function POST(req: NextRequest) {
  try {
    const { credential } = await req.json()

    if (!credential) {
      return Response.json(
        { success: false, error: 'Google credential is required' },
        { status: 400 },
      )
    }

    // Verify the Google credential token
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

    // Find or create user
    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId }, { email }] },
    })

    if (user) {
      // Link Google ID if not already linked
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId, avatarUrl: user.avatarUrl || picture },
        })
      }
    } else {
      user = await prisma.user.create({
        data: { email, name: name || email.split('@')[0], googleId, avatarUrl: picture },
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
