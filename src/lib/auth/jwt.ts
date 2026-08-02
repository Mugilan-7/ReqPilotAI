import { SignJWT, jwtVerify, type JWTPayload } from 'jose'
import { cookies } from 'next/headers'
import { randomBytes } from 'crypto'
import type { UserRole } from '@/types'

function getCookieValue(cookieHeader: string | null | undefined, name: string): string | null {
  if (!cookieHeader) return null

  for (const cookie of cookieHeader.split(';')) {
    const [rawName, ...rawValue] = cookie.trim().split('=')
    if (rawName === name) {
      return decodeURIComponent(rawValue.join('='))
    }
  }

  return null
}

const getSecret = () =>
  new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-change-me')

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export interface JwtUserPayload extends JWTPayload {
  userId: string
  email: string
  role: UserRole
  name?: string | null
  organizationId?: string | null
}

export async function signToken(payload: Omit<JwtUserPayload, 'exp' | 'iat'>): Promise<string> {
  return new SignJWT({ ...payload } as unknown as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<JwtUserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as unknown as JwtUserPayload
  } catch {
    return null
  }
}

export async function getSession(request?: Request): Promise<JwtUserPayload | null> {
  const tokenFromHeader = request ? getCookieValue(request.headers.get('cookie'), 'session') : null
  if (tokenFromHeader) {
    return verifyToken(tokenFromHeader)
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}

export function generateRefreshToken(): string {
  return randomBytes(48).toString('hex')
}
