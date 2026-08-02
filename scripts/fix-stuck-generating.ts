import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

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

async function main() {
  const { prisma } = await import('../src/lib/prisma')
  const db = prisma as unknown as {
    document: { updateMany(args: Record<string, unknown>): Promise<{ count: number }> }
    diagram: { updateMany(args: Record<string, unknown>): Promise<{ count: number }> }
    $disconnect(): Promise<void>
  }

  const docs = await db.document.updateMany({
    where: { status: 'GENERATING' },
    data: { status: 'FAILED' },
  })
  console.log('documents updated:', JSON.stringify(docs))

  const diagrams = await db.diagram.updateMany({
    where: { status: 'GENERATING' },
    data: { status: 'FAILED' },
  })
  console.log('diagrams updated:', JSON.stringify(diagrams))

  await db.$disconnect()
  process.exit(0)
}

main().catch((err) => {
  console.error('failed:', err)
  process.exit(1)
})
