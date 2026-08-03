export function getAppBaseUrl(requestUrl?: string | URL | null): string {
  if (requestUrl) {
    try {
      const url = typeof requestUrl === 'string' ? new URL(requestUrl) : requestUrl
      return url.origin
    } catch {
      // Fall through to env-based resolution below.
    }
  }

  const fromEnv = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '')
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, '')
  }

  if (process.env.NODE_ENV === 'production') {
    return 'https://reqpilot.ai'
  }

  return 'http://127.0.0.1:3000'
}

export function buildAppUrl(path: string, requestUrl?: string | URL | null): string {
  const base = getAppBaseUrl(requestUrl).replace(/\/$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalizedPath}`
}
