import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

// Load .env so the DB connection string is available.
const CWD = process.cwd()
const envPath = join(CWD, '.env')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const eqIdx = trimmed.indexOf('=')
    const key = trimmed.slice(0, eqIdx).trim()
    let value = trimmed.slice(eqIdx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = value
  }
}

type IndexSpec = { key: Record<string, 1 | -1>; name?: string; unique?: boolean; sparse?: boolean }

const INDEXES: Record<string, IndexSpec[]> = {
  users: [{ key: { email: 1 }, unique: true }],
  projects: [{ key: { ownerId: 1 } }, { key: { organizationId: 1 } }, { key: { updatedAt: -1 } }],
  project_members: [
    { key: { projectId: 1, email: 1 }, unique: true },
    { key: { projectId: 1 } },
    { key: { userId: 1 } },
    { key: { projectId: 1, status: 1 } },
  ],
  invitations: [
    { key: { tokenHash: 1 }, unique: true },
    { key: { projectId: 1, email: 1, status: 1 } },
    { key: { expiresAt: 1 }, sparse: true },
  ],
  requirements: [{ key: { projectId: 1 } }, { key: { projectId: 1, status: 1 } }],
  specifications: [{ key: { projectId: 1 } }],
  user_stories: [{ key: { projectId: 1 } }],
  acceptance_criteria: [{ key: { projectId: 1 } }],
  database_entities: [{ key: { projectId: 1 } }],
  api_endpoints: [{ key: { projectId: 1 } }],
  risks: [{ key: { projectId: 1 } }],
  future_enhancements: [{ key: { projectId: 1 } }],
  diagrams: [{ key: { projectId: 1 } }, { key: { projectId: 1, type: 1 }, unique: true }],
  exports: [{ key: { projectId: 1 } }],
  documents: [{ key: { projectId: 1 } }, { key: { projectId: 1, type: 1 }, unique: true }],
  conversations: [{ key: { projectId: 1 } }],
  meetings: [{ key: { projectId: 1 } }],
  requirement_analyses: [{ key: { projectId: 1 } }],
  activity_logs: [{ key: { projectId: 1, createdAt: -1 } }, { key: { projectId: 1 } }],
}

async function main() {
  const { getDb } = await import('../src/lib/mongodb')
  const db = await getDb()
  const dbName = db.databaseName
  console.log('')
  console.log('═══════════════════════════════════════════')
  console.log(`   ReqPilot AI — Database Indexes (${dbName})`)
  console.log('═══════════════════════════════════════════')
  console.log('')

  let created = 0
  let errors = 0

  for (const [collection, specs] of Object.entries(INDEXES)) {
    for (const spec of specs) {
      try {
        await db.collection(collection).createIndex(spec.key, {
          unique: spec.unique ?? false,
          sparse: spec.sparse ?? false,
        })
        const unique = spec.unique ? ' UNIQUE' : ''
        console.log(`  [OK] ${collection} ${JSON.stringify(spec.key)}${unique}`)
        created++
      } catch (error) {
        console.log(
          `  [FAIL] ${collection} ${JSON.stringify(spec.key)} — ${(error as Error).message}`,
        )
        errors++
      }
    }
  }

  console.log('')
  if (errors > 0) {
    console.log(`  ✘ ${errors} error(s), ${created} index(es) ensured. See messages above.\n`)
    process.exit(1)
  } else {
    console.log(`  ✔ ${created} index(es) ensured.\n`)
  }
}

main()
  .catch((error) => {
    console.error('\n[INDEXES] Failed:', error)
    process.exit(1)
  })
  .finally(() => process.exit(0))
