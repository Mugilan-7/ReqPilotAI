/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomUUID } from 'crypto'
import type { Collection, Sort } from 'mongodb'
import { getDb } from '@/lib/mongodb'
import { COLLECTIONS, RELATIONS } from './models'

export function generateId(): string {
  return randomUUID()
}

type AnyObj = Record<string, unknown>
type AnyDoc = AnyObj

const MODEL_BY_COLLECTION: Record<string, string> = {}
for (const [model, collection] of Object.entries(COLLECTIONS)) {
  MODEL_BY_COLLECTION[collection] = model
}

// ---------------------------------------------------------------------------
// Where translation (Prisma -> MongoDB)
// ---------------------------------------------------------------------------

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function translateCondition(value: unknown): unknown {
  if (value === null) return null
  if (typeof value !== 'object' || value instanceof Date) return value
  const v = value as AnyObj
  const out: AnyObj = {}
  for (const [op, operand] of Object.entries(v)) {
    switch (op) {
      case 'equals':
        out.$eq = operand
        break
      case 'in':
        out.$in = operand
        break
      case 'notIn':
        out.$nin = operand
        break
      case 'not':
        if (operand && typeof operand === 'object' && !(operand instanceof Date)) out.$ne = operand
        else out.$ne = operand
        break
      case 'contains':
        out.$regex = escapeRegex(String(operand))
        break
      case 'startsWith':
        out.$regex = `^${escapeRegex(String(operand))}`
        break
      case 'endsWith':
        out.$regex = `${escapeRegex(String(operand))}$`
        break
      case 'gt':
        out.$gt = operand
        break
      case 'gte':
        out.$gte = operand
        break
      case 'lt':
        out.$lt = operand
        break
      case 'lte':
        out.$lte = operand
        break
      case 'mode':
        if (operand === 'insensitive') out.$options = 'i'
        break
      case 'some':
        if (operand && typeof operand === 'object') out.$elemMatch = translateCondition(operand)
        else out.$in = [operand]
        break
      case 'none':
        out.$not = { $elemMatch: translateCondition(operand) }
        break
      case 'every':
        out.$all = [translateCondition(operand)]
        break
      default:
        out[op] = operand
    }
  }
  return out
}

async function translateWhere(modelName: string, where: AnyObj | undefined): Promise<AnyDoc> {
  if (!where) return {}
  const result: AnyDoc = {}
  const relations = RELATIONS[modelName] || {}

  for (const [key, value] of Object.entries(where)) {
    if (key === 'OR') {
      if (Array.isArray(value)) {
        result.$or = await Promise.all(value.map((w) => translateWhere(modelName, w as AnyObj)))
      }
      continue
    }
    if (key === 'AND') {
      if (Array.isArray(value)) {
        result.$and = await Promise.all(value.map((w) => translateWhere(modelName, w as AnyObj)))
      }
      continue
    }
    if (key === 'NOT') {
      const list = Array.isArray(value) ? value : [value]
      result.$nor = await Promise.all(list.map((w) => translateWhere(modelName, w as AnyObj)))
      continue
    }

    const rel = relations[key]
    if (rel && value && typeof value === 'object' && !(value instanceof Date)) {
      const inner = value as AnyObj
      const targetModel = MODEL_BY_COLLECTION[rel.collection]
      if (rel.isArray && inner.some && typeof inner.some === 'object') {
        const db = await getDb()
        const ids = await db
          .collection(rel.collection)
          .find(await translateWhere(targetModel, inner.some as AnyObj))
          .project({ id: 1 })
          .toArray()
        result[rel.foreignKey] = { $in: ids.map((d) => d.id) }
      } else {
        const db = await getDb()
        const ids = await db
          .collection(rel.collection)
          .find(await translateWhere(targetModel, inner))
          .project({ id: 1 })
          .toArray()
        result[rel.foreignKey] = { $in: ids.map((d) => d.id) }
      }
      continue
    }

    result[key] = translateCondition(value)
  }
  return result
}

// ---------------------------------------------------------------------------
// Data translation (Prisma create/update -> MongoDB fields)
// ---------------------------------------------------------------------------

function translateRelationValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(translateRelationValue)
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const v = value as AnyObj
    if (v.connect) return translateRelationValue(v.connect)
    if (v.set) return translateRelationValue(v.set)
    if (v.create) return v.create
    if (v.disconnect) return translateRelationValue(v.disconnect)
    if (typeof v.id === 'string') return v.id
    return v
  }
  return value
}

function translateData(data: AnyObj, modelName: string): AnyObj {
  const out: AnyObj = {}
  const relations = RELATIONS[modelName] || {}
  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      const v = value as AnyObj
      if ('connect' in v || 'create' in v || 'set' in v || 'push' in v || 'disconnect' in v) {
        const translated = translateRelationValue(value)
        const rel = relations[key]
        if (rel) {
          // Relation writes must be stored under the foreign key field name
          // (e.g. `owner: { connect: { id } }` -> `ownerId`), matching how
          // resolveIncludes reads `doc[rel.foreignKey]`.
          if (rel.isArray) {
            // Derived relations (e.g. `members`) are never stored on the doc;
            // they are resolved from the related collection at read time.
            continue
          }
          out[rel.foreignKey] = translated
        } else {
          out[key] = translated
        }
        continue
      }
      out[key] = value
      continue
    }
    out[key] = value
  }
  return out
}

// ---------------------------------------------------------------------------
// Order by translation
// ---------------------------------------------------------------------------

function translateOrderBy(orderBy: AnyObj | AnyObj[] | undefined): Sort {
  if (!orderBy) return {}
  const items = Array.isArray(orderBy) ? orderBy : [orderBy]
  const sort: AnyDoc = {}
  for (const item of items) {
    for (const [key, value] of Object.entries(item)) {
      if (value === 'asc') sort[key] = 1
      else if (value === 'desc') sort[key] = -1
      else if (value && typeof value === 'object') {
        sort[key] = (value as AnyObj).sort === 'desc' ? -1 : 1
      }
    }
  }
  return sort as Sort
}

// ---------------------------------------------------------------------------
// Select / Include
// ---------------------------------------------------------------------------

function applySelect(doc: AnyObj, select: AnyObj): AnyObj {
  const out: AnyObj = {}
  for (const [key, value] of Object.entries(select)) {
    if (key === '_count') {
      out._count = (value as AnyObj).select || value
      continue
    }
    if (value === true) {
      out[key] = doc[key]
    } else if (value && typeof value === 'object') {
      const sub = doc[key]
      if (Array.isArray(sub)) {
        out[key] = sub.map((s) =>
          applySelect(s as AnyObj, ((value as AnyObj).select || value) as AnyObj),
        )
      } else if (sub && typeof sub === 'object') {
        out[key] = applySelect(sub as AnyObj, ((value as AnyObj).select || value) as AnyObj)
      }
    }
  }
  return out
}

const COUNTABLE_RELATIONS: Record<string, Record<string, string>> = {
  project: {
    members: 'project_members',
    projectMembers: 'project_members',
    requirements: 'requirements',
    specifications: 'specifications',
    documents: 'documents',
    conversations: 'conversations',
    meetings: 'meetings',
    diagrams: 'diagrams',
    exports: 'exports',
    activityLogs: 'activity_logs',
    userStories: 'user_stories',
    acceptanceCriteria: 'acceptance_criteria',
    databaseEntities: 'database_entities',
    apiEndpoints: 'api_endpoints',
    risks: 'risks',
    futureEnhancements: 'future_enhancements',
    analysisSessions: 'requirement_analyses',
  },
  requirement: { comments: 'comments', children: 'requirements' },
  user: {
    sessions: 'sessions',
    ownedProjects: 'projects',
    conversations: 'conversations',
    documents: 'documents',
    meetings: 'meetings',
    activityLogs: 'activity_logs',
  },
  document: { versions: 'document_versions', shareLinks: 'document_share_links' },
  conversation: { messages: 'messages' },
  meeting: { transcripts: 'meeting_transcripts' },
  requirementAnalysis: { messages: 'analysis_messages' },
}

async function resolveCounts(doc: AnyObj, countSelect: AnyObj, modelName: string): Promise<AnyObj> {
  const out: AnyObj = {}
  const counts = COUNTABLE_RELATIONS[modelName] || {}
  const db = await getDb()
  for (const [field, collection] of Object.entries(counts)) {
    if (countSelect[field] !== true) continue
    const rel = RELATIONS[modelName]?.[field]
    if (!rel) continue
    if (rel.isArray && rel.mapFromDocId) {
      const arr = (doc[rel.foreignKey] as unknown[] | undefined) || []
      out[field] = await db.collection(collection).countDocuments({ id: { $in: arr } })
    } else if (rel.isArray) {
      out[field] = await db.collection(collection).countDocuments({ [rel.foreignKey]: doc.id })
    } else {
      out[field] = await db.collection(collection).countDocuments({ [rel.foreignKey]: doc.id })
    }
  }
  return out
}

async function finalizeDoc(
  doc: AnyObj,
  select: AnyObj | undefined,
  include: AnyObj | undefined,
  modelName: string,
): Promise<AnyObj> {
  let result = { ...doc }
  if (include) result = await resolveIncludes(result, include, modelName)
  if (select) result = applySelect(result, select)
  return result
}

async function resolveIncludes(doc: AnyObj, include: AnyObj, modelName: string): Promise<AnyObj> {
  const out: AnyObj = { ...doc }
  const relations = RELATIONS[modelName] || {}
  const db = await getDb()

  for (const [field, spec] of Object.entries(include)) {
    if (field === '_count') {
      const countSelect = ((spec as AnyObj).select || spec) as AnyObj
      out._count = await resolveCounts(doc, countSelect, modelName)
      continue
    }
    const rel = relations[field]
    if (!rel) continue
    const coll = db.collection(rel.collection)
    const subSpec = spec as AnyObj
    const subSelect = subSpec.select as AnyObj | undefined
    const subInclude = subSpec.include as AnyObj | undefined
    const take = typeof subSpec.take === 'number' ? subSpec.take : undefined
    const orderBy = subSpec.orderBy as AnyObj | AnyObj[] | undefined
    const targetModel = MODEL_BY_COLLECTION[rel.collection]

    if (rel.isArray && rel.mapFromDocId) {
      const arr = (doc[rel.foreignKey] as unknown[] | undefined) || []
      const cursor = coll.find({ id: { $in: arr } } as AnyDoc).sort(translateOrderBy(orderBy))
      if (take !== undefined) cursor.limit(take)
      const items = await cursor.toArray()
      out[field] = await Promise.all(
        items.map((it) => finalizeDoc(it as AnyObj, subSelect, subInclude, targetModel)),
      )
    } else if (rel.isArray) {
      const cursor = coll
        .find({ [rel.foreignKey]: doc.id } as AnyDoc)
        .sort(translateOrderBy(orderBy))
      if (take !== undefined) cursor.limit(take)
      const items = await cursor.toArray()
      out[field] = await Promise.all(
        items.map((it) => finalizeDoc(it as AnyObj, subSelect, subInclude, targetModel)),
      )
    } else {
      const fkVal = doc[rel.foreignKey]
      if (fkVal) {
        const item = await coll.findOne({ id: fkVal } as AnyDoc)
        out[field] = item
          ? await finalizeDoc(item as AnyObj, subSelect, subInclude, targetModel)
          : null
      } else {
        out[field] = null
      }
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// The adapter
// ---------------------------------------------------------------------------

export interface PrismaAdapter {
  [model: string]: {
    findUnique: (args: any) => Promise<any>
    findFirst: (args: any) => Promise<any>
    findMany: (args: any) => Promise<any[]>
    count: (args: any) => Promise<number>
    create: (args: any) => Promise<any>
    update: (args: any) => Promise<any>
    updateMany: (args: any) => Promise<{ count: number }>
    delete: (args: any) => Promise<any>
    deleteMany: (args: any) => Promise<{ count: number }>
    upsert: (args: any) => Promise<any>
    groupBy: (args: any) => Promise<any[]>
    aggregate: (args: any) => Promise<any>
  }
}

export async function createPrismaAdapter(): Promise<PrismaAdapter> {
  const db = await getDb()

  async function getCollection(modelName: string): Promise<Collection> {
    const name = COLLECTIONS[modelName]
    if (!name) throw new Error(`Unknown Prisma model: ${modelName}`)
    return db.collection(name)
  }

  const modelMethods: PrismaAdapter = {}

  for (const modelName of Object.keys(COLLECTIONS)) {
    modelMethods[modelName] = {
      async findUnique(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const doc = await coll.findOne(filter as AnyDoc)
        if (!doc) return null
        return finalizeDoc(doc as AnyObj, args.select, args.include, modelName)
      },

      async findFirst(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const sort = translateOrderBy(args.orderBy)
        const doc = await coll.findOne(filter as AnyDoc, { sort })
        if (!doc) return null
        return finalizeDoc(doc as AnyObj, args.select, args.include, modelName)
      },

      async findMany(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const sort = translateOrderBy(args.orderBy)
        const skip = args.skip || 0
        const take = args.take !== undefined ? args.take : 0
        const docs = await coll
          .find(filter as AnyDoc)
          .sort(sort)
          .skip(skip)
          .limit(take)
          .toArray()
        return Promise.all(
          docs.map((d) => finalizeDoc(d as AnyObj, args.select, args.include, modelName)),
        )
      },

      async count(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        return coll.countDocuments(filter as AnyDoc)
      },

      async create(args) {
        const coll = await getCollection(modelName)
        const id = generateId()
        const now = new Date()
        const data = translateData(args.data, modelName)
        const doc: AnyObj = {
          _id: id,
          id,
          ...data,
          createdAt: data.createdAt || now,
          updatedAt: data.updatedAt || now,
        }
        await coll.insertOne(doc)
        return finalizeDoc(doc, args.select, args.include, modelName)
      },

      async update(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const data = translateData(args.data, modelName)
        const updateData: AnyObj = { ...data, updatedAt: new Date() }
        const doc = await coll.findOneAndUpdate(
          filter as AnyDoc,
          { $set: updateData },
          { returnDocument: 'after' },
        )
        if (!doc) return null
        return finalizeDoc(doc as AnyObj, args.select, args.include, modelName)
      },

      async updateMany(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const data = translateData(args.data, modelName)
        const result = await coll.updateMany(filter as AnyDoc, {
          $set: { ...data, updatedAt: new Date() },
        })
        return { count: result.modifiedCount }
      },

      async delete(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const doc = await coll.findOneAndDelete(filter as AnyDoc)
        return doc ? (doc as AnyObj) : null
      },

      async deleteMany(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const result = await coll.deleteMany(filter as AnyDoc)
        return { count: result.deletedCount }
      },

      async upsert(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const existing = await coll.findOne(filter as AnyDoc)
        const now = new Date()
        if (existing) {
          const data = translateData(args.update, modelName)
          const updated = await coll.findOneAndUpdate(
            filter as AnyDoc,
            { $set: { ...data, updatedAt: now } },
            { returnDocument: 'after' },
          )
          return finalizeDoc((updated as AnyObj) || {}, args.select, args.include, modelName)
        }
        const id = generateId()
        const data = translateData(args.create, modelName)
        // merge unique-key fields from where into create data
        const merged: AnyObj = { ...data }
        for (const [k, v] of Object.entries(args.where)) {
          if (typeof v === 'string' && merged[k] === undefined) merged[k] = v
        }
        const doc: AnyObj = {
          _id: id,
          id,
          ...merged,
          createdAt: now,
          updatedAt: now,
        }
        await coll.insertOne(doc).catch(async () => {
          // unique conflict -> update
          const updated = await coll.findOneAndUpdate(
            filter as AnyDoc,
            { $set: { ...data, updatedAt: new Date() } },
            { returnDocument: 'after' },
          )
          if (updated) return finalizeDoc(updated as AnyObj, args.select, args.include, modelName)
          return null
        })
        return finalizeDoc(doc, args.select, args.include, modelName)
      },

      async groupBy(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const group: AnyObj = { _id: {} }
        for (const field of args.by) (group._id as AnyObj)[field] = `$${field}`
        if (args._count) group.count = { $sum: 1 }
        for (const agg of ['_sum', '_avg', '_min', '_max'] as const) {
          const spec = args[agg]
          if (spec) {
            for (const field of Object.keys(spec as AnyObj)) {
              const op = agg.replace('_', '').toLowerCase()
              group[`${agg}_${field}`] = { [`$${op}`]: `$${field}` }
            }
          }
        }
        const pipeline: AnyObj[] = []
        if (filter && Object.keys(filter).length > 0) pipeline.push({ $match: filter })
        pipeline.push({ $group: group })
        if (args.skip) pipeline.push({ $skip: args.skip })
        if (args.take !== undefined) pipeline.push({ $limit: args.take })
        const sort = translateOrderBy(args.orderBy)
        if (sort && Object.keys(sort).length > 0) pipeline.push({ $sort: sort })
        const rows = await coll.aggregate(pipeline).toArray()
        return rows.map((row) => {
          const out: AnyObj = { ...(row._id as AnyObj) }
          if (args._count) out._count = { id: row.count || 0 }
          for (const agg of ['_sum', '_avg', '_min', '_max'] as const) {
            const spec = args[agg]
            if (spec) {
              const inner: AnyObj = {}
              for (const field of Object.keys(spec as AnyObj)) {
                inner[field] = row[`${agg}_${field}`]
              }
              out[agg] = inner
            }
          }
          return out
        })
      },

      async aggregate(args) {
        const coll = await getCollection(modelName)
        const filter = await translateWhere(modelName, args.where)
        const group: AnyObj = { _id: null }
        if (args._count) group.count = { $sum: 1 }
        if (args._sum) {
          for (const field of Object.keys(args._sum as AnyObj)) {
            group[`sum_${field}`] = { $sum: `$${field}` }
          }
        }
        const pipeline: AnyObj[] = []
        if (filter && Object.keys(filter).length > 0) pipeline.push({ $match: filter })
        pipeline.push({ $group: group })
        const rows = await coll.aggregate(pipeline).toArray()
        const row = rows[0] || {}
        const out: AnyObj = {}
        if (args._count) out._count = { id: row.count || 0 }
        if (args._sum) {
          const inner: AnyObj = {}
          for (const field of Object.keys(args._sum as AnyObj))
            inner[field] = row[`sum_${field}`] || 0
          out._sum = inner
        }
        return out
      },
    }
  }

  return modelMethods
}
