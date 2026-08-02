const store = new Map<string, { count: number; resetAt: number }>()

export function rateLimit(options: { interval: number; maxRequests: number; key: string }) {
  const now = Date.now()
  const entry = store.get(options.key)

  if (!entry || now > entry.resetAt) {
    store.set(options.key, { count: 1, resetAt: now + options.interval })
    return { allowed: true, remaining: options.maxRequests - 1 }
  }

  if (entry.count >= options.maxRequests) {
    return { allowed: false, remaining: 0 }
  }

  entry.count++
  return { allowed: true, remaining: options.maxRequests - entry.count }
}
