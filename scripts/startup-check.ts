import { existsSync, readFileSync } from 'fs'
import { join } from 'path'

let errors = 0
let warnings = 0

const CWD = process.cwd()

function ok(label: string, msg: string) {
  console.log(`  [OK] ${label}: ${msg}`)
}

function fail(label: string, msg: string) {
  console.log(`  [FAIL] ${label}: ${msg}`)
  errors++
}

function warn(label: string, msg: string) {
  console.log(`  [WARN] ${label}: ${msg}`)
  warnings++
}

function readEnv(key: string): string | null {
  try {
    const envPath = join(CWD, '.env')
    if (!existsSync(envPath)) return null
    const content = readFileSync(envPath, 'utf-8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (trimmed.startsWith('#') || !trimmed.includes('=')) continue
      const eqIdx = trimmed.indexOf('=')
      const k = trimmed.slice(0, eqIdx).trim()
      if (k === key) {
        let v = trimmed.slice(eqIdx + 1).trim()
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1)
        }
        return v || null
      }
    }
    return null
  } catch {
    return null
  }
}

function check() {
  console.log('\n═══════════════════════════════════════════')
  console.log('   ReqPilot AI — Startup Environment Check')
  console.log('═══════════════════════════════════════════\n')

  const nodeVer = process.version
  const major = parseInt(nodeVer.slice(1).split('.')[0], 10)
  if (major >= 18) {
    ok('Node.js', `${nodeVer} (≥ 18)`)
  } else {
    fail('Node.js', `${nodeVer} — need ≥ 18`)
  }

  const envPath = join(CWD, '.env')
  if (existsSync(envPath)) {
    ok('.env file', 'found')
  } else {
    fail('.env file', 'MISSING — copy .env.example to .env')
  }

  const nmPath = join(CWD, 'node_modules')
  if (existsSync(nmPath)) {
    ok('node_modules', 'found')
  } else {
    fail('node_modules', 'MISSING — run npm install')
  }

  const mongoPath = join(CWD, 'node_modules', 'mongodb')
  if (existsSync(mongoPath)) {
    ok('mongodb driver', 'installed')
  } else {
    fail('mongodb driver', 'MISSING — run npm install')
  }

  const dbUrl = readEnv('MONGODB_URI')
  if (dbUrl && dbUrl.startsWith('mongodb')) {
    ok('MONGODB_URI', 'configured')
  } else if (dbUrl) {
    warn('MONGODB_URI', 'set but may not be a valid MongoDB connection string')
  } else {
    warn('MONGODB_URI', 'not set — database features unavailable (server still starts)')
  }

  const jwtSecret = readEnv('JWT_SECRET')
  if (jwtSecret && jwtSecret !== 'fallback-secret-change-me') {
    ok('JWT_SECRET', 'configured')
  } else {
    const actualEnv = readEnv('JWT_SECRET')
    if (actualEnv && actualEnv.length >= 16) {
      ok('JWT_SECRET', 'configured')
    } else {
      warn('JWT_SECRET', 'weak or default — set a strong secret for production')
    }
  }

  const geminiKey = readEnv('GEMINI_API_KEY')
  if (geminiKey && geminiKey.length > 0) {
    ok('GEMINI_API_KEY', 'configured')
  } else {
    warn('GEMINI_API_KEY', 'not set — AI features disabled (server still starts)')
  }

  const geminiModel = readEnv('GEMINI_MODEL')
  if (geminiModel) {
    ok('GEMINI_MODEL', geminiModel)
  } else {
    warn('GEMINI_MODEL', 'not set — will use default')
  }

  try {
    const pkg = JSON.parse(readFileSync(join(CWD, 'package.json'), 'utf-8'))
    ok('Next.js', pkg.dependencies.next || 'unknown')
  } catch {
    warn('Next.js', 'could not read version')
  }

  console.log()
  if (errors > 0) {
    console.log(`  ✘ ${errors} error(s), ${warnings} warning(s) — fix errors above.\n`)
    process.exit(1)
  } else if (warnings > 0) {
    console.log(`  ✔ Server starts. ${warnings} warning(s) — some features may be limited.\n`)
  } else {
    console.log('  ✔ All checks passed. Server ready.\n')
  }
}

check()
