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

export function handleAuthError(error: unknown) {
  if (error instanceof AuthError) {
    return Response.json(
      { success: false, error: error.message, code: error.code },
      { status: error.statusCode },
    )
  }
  console.error('Unexpected auth error:', error)
  return Response.json({ success: false, error: 'An unexpected error occurred' }, { status: 500 })
}
