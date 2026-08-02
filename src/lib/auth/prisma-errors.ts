export function isMongoError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const e = error as Record<string, unknown>
  const name = typeof e.name === 'string' ? e.name : ''
  const code = e.code
  return (
    name.startsWith('Mongo') ||
    name === 'MongoServerError' ||
    name === 'MongoNetworkError' ||
    name === 'MongoNetworkTimeoutError' ||
    name === 'MongoServerSelectionError' ||
    code === 11000 ||
    name === 'MongoBulkWriteError'
  )
}

export function getMongoErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return 'A database error occurred. Please try again.'
  const e = error as Record<string, unknown>
  const msg = typeof e.message === 'string' ? e.message : ''
  const code = typeof e.code === 'number' ? `[${e.code}] ` : ''
  if (msg) return `${code}${msg.split('\n')[0].trim()}`
  return 'A database error occurred. Please try again.'
}

export function isPrismaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const e = error as Record<string, unknown>
  const name = e?.name
  if (typeof name !== 'string') return false
  return (
    name === 'PrismaClientInitializationError' ||
    name === 'PrismaClientKnownRequestError' ||
    name === 'PrismaClientUnknownRequestError' ||
    name === 'PrismaClientRustPanicError' ||
    name === 'PrismaClientValidationError'
  )
}

export function getPrismaErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return 'An unexpected error occurred'
  const e = error as Record<string, unknown>
  const msg = typeof e.message === 'string' ? e.message : ''
  const code = typeof e.code === 'string' ? `[${e.code}] ` : ''
  if (msg) return `${code}${msg.split('\n')[0].trim()}`
  return 'A database error occurred. Please try again.'
}
