import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/reset-password']
const publicPrefixes = [
  '/_next',
  '/favicon',
  '/api/auth',
  '/api/test-gemini',
  '/api/health',
  '/invite',
  '/api/invitations',
  '/shared',
  '/api/shared',
]

const getSecret = () =>
  new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-change-me')

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  const isPublic =
    publicRoutes.includes(pathname) || publicPrefixes.some((p) => pathname.startsWith(p))
  if (isPublic) return NextResponse.next()

  const token = req.cookies.get('session')?.value
  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  try {
    await jwtVerify(token, getSecret())
    return NextResponse.next()
  } catch {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Session expired' }, { status: 401 })
    }
    const res = NextResponse.redirect(new URL('/login', req.url))
    res.cookies.delete('session')
    return res
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
