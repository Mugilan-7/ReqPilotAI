import { MongoClient, type Db } from 'mongodb'

const uri = process.env.MONGODB_URI || ''
if (!uri) {
  if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'test') {
    console.warn('[MONGODB] MONGODB_URI is not set. Database operations will fail.')
  }
}

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient
  mongoDb?: Db
  mongoConnectPromise?: Promise<{ client: MongoClient; db: Db }>
}

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (globalForMongo.mongoClient && globalForMongo.mongoDb) {
    return { client: globalForMongo.mongoClient, db: globalForMongo.mongoDb }
  }

  if (!globalForMongo.mongoConnectPromise) {
    globalForMongo.mongoConnectPromise = (async () => {
      if (!uri) {
        throw new Error('MONGODB_URI environment variable is not defined')
      }

      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        socketTimeoutMS: 60000,
      })

      await client.connect()
      const db = client.db()

      globalForMongo.mongoClient = client
      globalForMongo.mongoDb = db

      return { client, db }
    })().catch((error) => {
      globalForMongo.mongoConnectPromise = undefined
      throw error
    })
  }

  return globalForMongo.mongoConnectPromise
}

export async function getDb(): Promise<Db> {
  const { db } = await connectToDatabase()
  return db
}

export async function disconnectFromDatabase(): Promise<void> {
  if (globalForMongo.mongoClient) {
    await globalForMongo.mongoClient.close().catch(() => {})
    globalForMongo.mongoClient = undefined
    globalForMongo.mongoDb = undefined
    globalForMongo.mongoConnectPromise = undefined
  }
}
