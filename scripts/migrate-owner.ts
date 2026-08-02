import { readFileSync } from 'fs'
for (const line of readFileSync('D:/ReqPilotAI/.env', 'utf-8').split('\n')) {
  const t = line.trim()
  if (t.startsWith('#') || !t.includes('=')) continue
  const i = t.indexOf('=')
  const k = t.slice(0, i).trim()
  let v = t.slice(i + 1).trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
    v = v.slice(1, -1)
  if (!process.env[k]) process.env[k] = v
}

function asId(value: unknown): string | null {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object' && typeof (value as { id?: unknown }).id === 'string') {
    return (value as { id: string }).id
  }
  return null
}

/**
 * Migrates legacy relation writes (stored under the relation key, e.g. `owner`)
 * into their canonical foreign key fields (`ownerId`). Idempotent and safe to
 * re-run. Never overwrites an existing foreign key.
 */
async function main() {
  const { getDb } = await import('../src/lib/mongodb')
  const db = await getDb()

  const summary: Record<string, number> = {}

  // ---- projects: owner -> ownerId, organization -> organizationId, template -> templateId
  const projectOps: { id: string; set: Record<string, unknown>; unset: string[] }[] = []
  const projects = await db
    .collection('projects')
    .find({})
    .project({
      id: 1,
      ownerId: 1,
      owner: 1,
      organizationId: 1,
      organization: 1,
      templateId: 1,
      template: 1,
    })
    .toArray()
  for (const p of projects) {
    const set: Record<string, unknown> = {}
    const unset: string[] = []
    const owner = asId(p.owner)
    if (owner && !p.ownerId) {
      set.ownerId = owner
      unset.push('owner')
    }
    const organization = asId(p.organization)
    if (organization && !p.organizationId) {
      set.organizationId = organization
      unset.push('organization')
    }
    const template = asId(p.template)
    if (template && !p.templateId) {
      set.templateId = template
      unset.push('template')
    }
    if (Object.keys(set).length > 0) projectOps.push({ id: p.id, set, unset })
  }

  let n = 0
  for (const op of projectOps) {
    const update: Record<string, unknown> = { $set: op.set }
    if (op.unset.length > 0) update.$unset = Object.fromEntries(op.unset.map((k) => [k, 1]))
    await db.collection('projects').updateOne({ id: op.id }, update)
    n++
  }
  summary['projects_relation_fields_fixed'] = n

  // ---- templates: createdBy -> createdById, organization -> organizationId
  const templateOps: { id: string; set: Record<string, unknown>; unset: string[] }[] = []
  const templates = await db
    .collection('templates')
    .find({})
    .project({ id: 1, createdById: 1, createdBy: 1, organizationId: 1, organization: 1 })
    .toArray()
  for (const t of templates) {
    const set: Record<string, unknown> = {}
    const unset: string[] = []
    const createdBy = asId(t.createdBy)
    if (createdBy && !t.createdById) {
      set.createdById = createdBy
      unset.push('createdBy')
    }
    const organization = asId(t.organization)
    if (organization && !t.organizationId) {
      set.organizationId = organization
      unset.push('organization')
    }
    if (Object.keys(set).length > 0) templateOps.push({ id: t.id, set, unset })
  }

  n = 0
  for (const op of templateOps) {
    const update: Record<string, unknown> = { $set: op.set }
    if (op.unset.length > 0) update.$unset = Object.fromEntries(op.unset.map((k) => [k, 1]))
    await db.collection('templates').updateOne({ id: op.id }, update)
    n++
  }
  summary['templates_relation_fields_fixed'] = n

  // ---- post-check: report any project still lacking an owner id
  const orphaned = await db
    .collection('projects')
    .find({ $or: [{ ownerId: { $exists: false } }, { ownerId: null }] })
    .project({ id: 1, name: 1 })
    .toArray()
  summary['projects_without_ownerId_after'] = orphaned.length
  if (orphaned.length > 0) {
    console.warn('WARN: projects still missing ownerId:', JSON.stringify(orphaned))
  }

  console.log('MIGRATION_SUMMARY', JSON.stringify(summary, null, 2))
  process.exit(0)
}
main().catch((e) => {
  console.error('FATAL', e)
  process.exit(1)
})
