export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
    public code?: string,
  ) {
    super(message)
    this.name = 'AuthError'
  }
}

export class InvalidCredentialsError extends AuthError {
  constructor() {
    super('Invalid email or password', 401, 'INVALID_CREDENTIALS')
  }
}

export class WrongPasswordError extends AuthError {
  constructor() {
    super('Incorrect password', 401, 'WRONG_PASSWORD')
  }
}

export class EmailInUseError extends AuthError {
  constructor() {
    super('An account with this email already exists', 409, 'EMAIL_IN_USE')
  }
}

export class UserNotFoundError extends AuthError {
  constructor() {
    super('No account found with this email', 404, 'USER_NOT_FOUND')
  }
}

export class InvalidTokenError extends AuthError {
  constructor() {
    super('Invalid or expired token', 401, 'INVALID_TOKEN')
  }
}

export class UnauthorizedError extends AuthError {
  constructor() {
    super('Unauthorized', 401, 'UNAUTHORIZED')
  }
}

export class ForbiddenError extends AuthError {
  constructor() {
    super('You do not have permission to perform this action', 403, 'FORBIDDEN')
  }
}

import { isPrismaError, isMongoError } from './prisma-errors'

export function handleAuthError(error: unknown) {
  if (error instanceof AuthError) {
    return Response.json(
      { success: false, error: error.message, code: error.code },
      { status: error.statusCode },
    )
  }
  if (error instanceof SyntaxError) {
    console.error('[AUTH] Invalid request:', error)
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 })
  }

  const message = error instanceof Error ? error.message : String(error)
  const name = error instanceof Error ? error.name : typeof error
  const stack = error instanceof Error ? error.stack?.split('\n').slice(0, 3).join('; ') : ''
  console.error('[AUTH] Unhandled error:', { name, message, stack, error })

  if (isPrismaError(error) || isMongoError(error)) {
    const lines = message.split('\n').filter((l) => l.trim())
    const reason =
      lines.find(
        (l) =>
          l.includes("Can't reach") ||
          l.includes('ECONNREFUSED') ||
          l.includes('does not exist') ||
          l.includes('authentication failed'),
      ) ||
      lines[lines.length - 1] ||
      message
    console.error('[AUTH] Database error:', reason)
    return Response.json({ success: false, error: reason }, { status: 503 })
  }

  return Response.json({ success: false, error: message || 'Unknown error' }, { status: 500 })
}
