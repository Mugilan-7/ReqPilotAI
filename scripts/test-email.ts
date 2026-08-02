/**
 * SMTP connectivity test for ReqPilot AI (development only).
 *
 * Usage:
 *   npm run test:email                # verify() + send test mail to SMTP_USER
 *   npm run test:email -- --to=x@y.z  # send test mail to a specific recipient
 *   npm run test:email -- --verify    # only run transporter.verify(), no send
 *
 * This script NEVER prints the SMTP password or credentials.
 */
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { createTransporter, getSmtpConfig, verifySmtp } from '../src/lib/email'

const CWD = process.cwd()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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

function safeSmtpError(error: unknown): Record<string, unknown> {
  const e = error as Error & {
    code?: string
    responseCode?: number
    response?: string
    command?: string
  }
  const out: Record<string, unknown> = {
    code: e?.code,
    responseCode: e?.responseCode,
    response: typeof e?.response === 'string' ? e.response.slice(0, 500) : undefined,
    message: e?.message,
  }
  if (e?.command && /^AUTH\b/i.test(e.command)) out.command = 'AUTH <redacted>'
  return out
}

async function main() {
  loadEnv()
  const args = process.argv.slice(2)
  const toFlag = args.find((a) => a.startsWith('--to='))
  const recipient = toFlag ? toFlag.slice('--to='.length) : process.env.SMTP_USER || ''
  const verifyOnly = args.includes('--verify')

  const config = getSmtpConfig()
  const port = Number(process.env.SMTP_PORT || 587)
  const secureMode =
    port === 465 ? 'Implicit TLS (secure: true, port 465)' : 'STARTTLS (secure: false, port 587/25)'
  const userValid = EMAIL_RE.test(config.user)
  const fromValid = EMAIL_RE.test(config.from)

  console.log('SMTP HOST:', config.host)
  console.log('SMTP PORT:', port, '(raw:', String(process.env.SMTP_PORT || 587) + ')')
  console.log('SECURE MODE:', secureMode)
  console.log(
    'SMTP CONFIG DETECTED:',
    config.configured
      ? 'YES (SMTP_HOST + SMTP_USER + SMTP_PASS present)'
      : 'NO — missing SMTP_USER/SMTP_PASS',
  )
  console.log(
    'SMTP_USER:',
    config.user || '(empty)',
    userValid ? '(valid format)' : '(INVALID FORMAT)',
  )
  console.log(
    'SMTP_FROM:',
    config.from || '(empty)',
    fromValid ? '(valid format)' : '(INVALID FORMAT)',
  )
  console.log(
    'SMTP_PASS:',
    config.pass ? `set (${config.pass.length} chars, value hidden)` : 'MISSING',
  )
  console.log('')

  if (!config.configured) {
    console.error('[TEST-EMAIL] Aborting: SMTP is not fully configured.')
    process.exit(1)
  }

  console.log('→ Running transporter.verify()...')
  const verify = await verifySmtp()
  console.log('TRANSPORTER VERIFY:', verify.ok ? 'SUCCESS' : 'FAILED')
  console.log('  ', verify.message)
  if (verify.code) console.log('  error code:', verify.code)
  if (verify.responseCode) console.log('  SMTP response code:', verify.responseCode)
  console.log('')

  if (!verify.ok) {
    console.error('[TEST-EMAIL] Aborting: transporter.verify() did not succeed.')
    process.exit(1)
  }

  if (verifyOnly) {
    console.log('[TEST-EMAIL] --verify mode: no email sent.')
    process.exit(0)
  }

  if (!recipient || !EMAIL_RE.test(recipient)) {
    console.error('[TEST-EMAIL] No valid recipient. Use --to=email@example.com or set SMTP_USER.')
    process.exit(1)
  }

  const transporter = createTransporter()
  console.log(`→ Sending one test email to ${recipient}...`)
  try {
    const info = await transporter.sendMail({
      from: config.from,
      to: recipient,
      subject: 'ReqPilot AI — SMTP connectivity test',
      text: 'This is a test email sent by the ReqPilot AI SMTP verification script.',
      html: '<p>This is a test email sent by the <strong>ReqPilot AI</strong> SMTP verification script.</p>',
    })
    console.log('TEST EMAIL: SENT (messageId:', info.messageId + ')')
    console.log('TEST EMAIL: response:', (info.response || '').slice(0, 300))
    console.log('[TEST-EMAIL] Done.')
    process.exit(0)
  } catch (error) {
    console.error('TEST EMAIL: FAILED')
    console.error('[TEST-EMAIL]', JSON.stringify(safeSmtpError(error), null, 2))
    process.exit(1)
  }
}

main()
