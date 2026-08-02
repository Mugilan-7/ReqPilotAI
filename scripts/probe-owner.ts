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

async function main() {
  const { getDb } = await import('../src/lib/mongodb')
  const db = await getDb()

  const projects = await db
    .collection('projects')
    .find({})
    .project({
      id: 1,
      name: 1,
      ownerId: 1,
      owner: 1,
      organizationId: 1,
      organization: 1,
      createdAt: 1,
    })
    .toArray()
  console.log('PROJECT_COUNT', projects.length)
  for (const p of projects.slice(0, 15)) {
    console.log(
      'PROJ',
      JSON.stringify({
        id: p.id,
        name: p.name,
        ownerId: p.ownerId ?? null,
        owner: p.owner ?? null,
        organizationId: p.organizationId ?? null,
        organization: p.organization ?? null,
        createdAt: p.createdAt,
      }),
    )
  }

  const users = await db
    .collection('users')
    .find({})
    .project({ id: 1, email: 1, organizationId: 1, organization: 1 })
    .toArray()
  console.log('USER_COUNT', users.length)
  for (const u of users.slice(0, 8)) {
    console.log(
      'USER',
      JSON.stringify({
        id: u.id,
        email: u.email,
        organizationId: u.organizationId ?? null,
        organization: u.organization ?? null,
      }),
    )
  }

  const memberships = await db
    .collection('project_members')
    .find({})
    .project({ projectId: 1, userId: 1, role: 1, status: 1 })
    .limit(8)
    .toArray()
  console.log('MEMBERSHIPS', JSON.stringify(memberships))

  process.exit(0)
}
main().catch((e) => {
  console.error('FATAL', e)
  process.exit(1)
})
