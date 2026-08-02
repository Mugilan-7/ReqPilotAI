/**
 * Independent service isolation test (development only).
 *
 * Purpose: determine WHICH external TLS connection produces
 *   tlsv1 alert internal error (alert 80).
 *
 * Tests each service separately and never prints credentials.
 *   A. MongoDB Atlas
 *   B. Gmail SMTP / Nodemailer
 *   C. Gemini API
 *   D. Google OAuth configuration presence
 *
 * Usage:
 *   npm run diagnose -- scripts/diagnose-tls.ts
 *   npx tsx scripts/diagnose-tls.ts
 */
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { MongoClient } from 'mongodb'
import { createTransporter, getSmtpConfig, verifySmtp } from '../src/lib/email'
import { callGemini, hasGeminiKey } from '../src/lib/ai/gemini'

const CWD = process.cwd()

function loadEnv() {
  const envPath = join(CWD, '.env')
  if (!existsSync(envPath)) return
  const content = readFileSync(envPath, 'utf-8')
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const eqIdx = trimmed.indexOf('=')
    const key = trimmed.slice(0, eqIdx).trim()
    if (!key || key in process.env) continue
    let value = trimmed.slice(eqIdx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    process.env[key] = value
  }
}

function errorChain(err: unknown): string {
  const parts: string[] = []
  let e = err as Error & { code?: string; cause?: unknown }
  let depth = 0
  while (e && depth < 6) {
    const label = `code=${e.code ?? 'n/a'}`
    parts.push(`${label} ${e.name}: ${e.message}`)
    const c = e.cause as (Error & { code?: string }) | undefined
    if (!c) break
    e = c
    depth++
  }
  return parts.join(' | ')
}

function tlsRelated(msg: string): boolean {
  return /tls|ssl|alert|0A000438|C0180000|handshake|Certificate|econn|timeout/i.test(msg)
}

function result(label: string, ok: boolean, detail: string) {
  const verdict = ok ? 'PASS' : 'FAIL'
  const flag = tlsRelated(detail) ? '  <-- contains TLS/SSL error signature' : ''
  console.log(`${label}: ${verdict}`)
  console.log(`  ${detail}${flag}`)
  console.log('')
  return ok
}

async function testMongoDB(): Promise<boolean> {
  const uri = process.env.MONGODB_URI || ''
  if (!uri) {
    return result('MongoDB', false, 'MONGODB_URI is not set')
  }
  const scheme = uri.startsWith('mongodb+srv://')
    ? 'mongodb+srv://'
    : uri.startsWith('mongodb://')
      ? 'mongodb://'
      : 'unknown'
  let host = '(unparseable)'
  try {
    host = uri.replace(/^mongodb\+?srv:\/\/[^@]*@/, '').split('/')[0] || '(empty)'
  } catch {
    host = '(unparseable)'
  }
  console.log(`  URI scheme: ${scheme}, host: ${host}`)
  if (scheme === 'unknown') return result('MongoDB', false, `Unsupported URI scheme (${scheme})`)
  if (host.includes('localhost') || host.includes('5434'))
    return result('MongoDB', false, `Legacy/localhost host: ${host}`)

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 })
  try {
    await client.connect()
    await client.db('admin').command({ ping: 1 })
    const dbName = client.db().databaseName
    console.log(`  connected db: ${dbName}`)
    return result('MongoDB', true, 'connection + ping succeeded (TLS handshake OK)')
  } catch (err) {
    return result('MongoDB', false, errorChain(err))
  } finally {
    await client.close().catch(() => {})
  }
}

async function testSMTP(): Promise<boolean> {
  const config = getSmtpConfig()
  const port = Number(process.env.SMTP_PORT || 587)
  const mode = port === 465 ? 'secure:true (implicit TLS)' : `secure:false (STARTTLS, port ${port})`
  console.log(
    `  host=${config.host} port=${port} user=${config.user || '(empty)'} pass=${config.pass ? 'set' : 'MISSING'} ${mode}`,
  )
  if (!config.configured)
    return result(
      'SMTP',
      false,
      'SMTP not fully configured (missing SMTP_HOST/SMTP_USER/SMTP_PASS)',
    )

  const verify = await verifySmtp()
  if (!verify.ok) {
    return result('SMTP', false, `${verify.code ?? ''} ${verify.message}`.trim())
  }
  console.log('  verify():', verify.message)

  const transporter = createTransporter()
  try {
    const info = await transporter.sendMail({
      from: config.from,
      to: config.user,
      subject: 'ReqPilot AI — TLS diagnostic test',
      text: 'TLS diagnostic test email.',
    })
    return result(
      'SMTP',
      true,
      `verify() OK + test email accepted (messageId ${info.messageId}, 250 OK)`,
    )
  } catch (err) {
    const e = err as Error & { code?: string; response?: string; responseCode?: number }
    return result(
      'SMTP',
      false,
      `verify() OK but send failed: code=${e.code ?? 'n/a'} ${e.message}${e.response ? ' | ' + String(e.response).slice(0, 200) : ''}`,
    )
  }
}

async function testGemini(): Promise<boolean> {
  const keySet = hasGeminiKey()
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash'
  console.log(
    `  api key set: ${keySet ? 'yes (' + (process.env.GEMINI_API_KEY?.length ?? 0) + ' chars)' : 'NO'}, model: ${model}`,
  )
  if (!keySet) return result('Gemini', false, 'GEMINI_API_KEY is not set')

  try {
    const out = await callGemini(
      'Reply with exactly the word OK.',
      'You are a connectivity diagnostic.',
    )
    const trimmed = out.trim()
    return result('Gemini', true, `request succeeded, response: "${trimmed.slice(0, 120)}"`)
  } catch (err) {
    return result('Gemini', false, errorChain(err))
  }
}

function testGoogleOAuth(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID || ''
  const pubId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''
  const secret = process.env.GOOGLE_CLIENT_SECRET || ''
  const ok = id.length > 0 && pubId.length > 0 && secret.length > 0
  const idMatches = id.length > 0 && id === pubId
  const looksValid = id.length > 0 && id.endsWith('.apps.googleusercontent.com')
  console.log(
    `  server GOOGLE_CLIENT_ID set: ${id.length > 0}, NEXT_PUBLIC id set: ${pubId.length > 0}, server secret set: ${secret.length > 0}`,
  )
  console.log(
    `  server id === public id: ${idMatches}, id ends with .apps.googleusercontent.com: ${looksValid}`,
  )
  return result(
    'Google OAuth config',
    ok && idMatches && looksValid,
    ok && idMatches && looksValid
      ? 'IDs present and consistent (no TLS involved at config level)'
      : 'config present but inconsistent or incomplete',
  )
}

async function main() {
  loadEnv()
  console.log('=== ReqPilot AI — TLS alert 80 isolation ===')
  console.log(
    `node ${process.version} | NODE_TLS_REJECT_UNAUTHORIZED=${process.env.NODE_TLS_REJECT_UNAUTHORIZED ?? '(unset)'}`,
  )
  console.log('')
  const a = await testMongoDB()
  const b = await testSMTP()
  const c = await testGemini()
  const d = testGoogleOAuth()
  console.log('=== SUMMARY ===')
  console.log(`MongoDB: ${a ? 'PASS' : 'FAIL'}`)
  console.log(`SMTP: ${b ? 'PASS' : 'FAIL'}`)
  console.log(`Gemini: ${c ? 'PASS' : 'FAIL'}`)
  console.log(`Google OAuth config: ${d ? 'PASS' : 'FAIL'}`)
}

main()
