import type { Request, Response, NextFunction } from 'express'
import { jwtVerify, type JWTPayload } from 'jose'
import { env } from '../config/env'
import { UnauthorizedError } from '../errors/AppError'

const getSecret = () => new TextEncoder().encode(env.JWT_SECRET)

export interface AuthPayload extends JWTPayload {
  userId: string
  email: string
  role: 'ADMIN' | 'MEMBER' | 'VIEWER'
  name?: string | null
  organizationId?: string | null
}

declare module 'express' {
  interface Request {
    user?: AuthPayload
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid authorization header')
    }

    const token = authHeader.slice(7)
    const { payload } = await jwtVerify(token, getSecret())
    req.user = payload as unknown as AuthPayload
    next()
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      next(error)
    } else {
      next(new UnauthorizedError('Invalid or expired token'))
    }
  }
}

export function authorize(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new UnauthorizedError())
      return
    }
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      next(new UnauthorizedError('Insufficient permissions'))
      return
    }
    next()
  }
}
