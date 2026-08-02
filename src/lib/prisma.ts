import { createPrismaAdapter, type PrismaAdapter } from '@/lib/db/adapter'

let adapterPromise: Promise<PrismaAdapter> | null = null

function getAdapter(): Promise<PrismaAdapter> {
  if (!adapterPromise) {
    adapterPromise = createPrismaAdapter().catch((err) => {
      adapterPromise = null
      throw err
    })
  }
  return adapterPromise
}

function createModelProxy(modelName: string): Record<string, unknown> {
  return new Proxy({} as Record<string, unknown>, {
    get(_target, method) {
      if (typeof method === 'symbol') return undefined
      return async (...args: unknown[]) => {
        const adapter = await getAdapter()
        const model = adapter[modelName]
        const fn = (model as Record<string, unknown> | undefined)?.[method as string]
        if (typeof fn !== 'function') {
          throw new Error(`Unknown method: ${modelName}.${String(method)}`)
        }
        return fn(...args)
      }
    },
  })
}

export const prisma = new Proxy({} as PrismaAdapter & Record<string, unknown>, {
  get(target, prop) {
    if (typeof prop === 'symbol') return undefined
    const key = prop as string
    if (key === '$connect') {
      return async () => {
        await getAdapter()
      }
    }
    if (key === '$disconnect') {
      return async () => {}
    }
    if (key === '$on') return () => {}
    if (target[key as keyof PrismaAdapter]) return target[key as keyof PrismaAdapter]
    return createModelProxy(key)
  },
})
