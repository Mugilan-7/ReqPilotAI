const inflight = new Map<string, number>()

const TTL_MS = 10 * 60 * 1000

export function tryAcquireInflight(key: string): boolean {
  const now = Date.now()
  const existing = inflight.get(key)
  if (existing && now - existing < TTL_MS) {
    return false
  }
  inflight.set(key, now)
  return true
}

export function releaseInflight(key: string): void {
  inflight.delete(key)
}
