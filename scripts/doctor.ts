import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { execSync } from 'child_process'

const CWD = process.cwd()
let exitCode = 0

function log(label: string, msg: string, ok: boolean | 'warn') {
  const icon = ok === true ? '[OK]' : ok === 'warn' ? '[WARN]' : '[FAIL]'
  console.log(`  ${icon} ${label}: ${msg}`)
  if (ok === false) exitCode = 1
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

function run(cmd: string, label: string, fatal = false): boolean {
  try {
    console.log(`\n  → ${label}...`)
    execSync(cmd, { cwd: CWD, stdio: 'pipe', timeout: 60000 })
    console.log(`    ✔ Done`)
    return true
  } catch (e: unknown) {
    const err = e as { stderr?: Buffer; stdout?: Buffer; status?: number; message: string }
    const detail = err.stderr?.toString() || err.stdout?.toString() || err.message
    if (fatal) {
      console.error(`    ✘ FAILED: ${detail}`)
      exitCode = 1
    } else {
      console.error(`    ⚠ Non-fatal: ${detail.slice(0, 200)}`)
    }
    return false
  }
}

console.log('\n═══════════════════════════════════════════')
console.log('   ReqPilot AI — Doctor (Diagnose & Repair)')
console.log('═══════════════════════════════════════════\n')

// 1. Node & npm
const nodeVer = process.version
log('Node.js', `v${nodeVer.slice(1)}`, parseInt(nodeVer.slice(1).split('.')[0], 10) >= 18)

try {
  const npmVer = execSync('npm --version', { encoding: 'utf-8' }).trim()
  log('npm', npmVer, true)
} catch {
  log('npm', 'not found', false)
}

// 2. .env check + fix
const envPath = join(CWD, '.env')
const envExists = existsSync(envPath)
log('.env', envExists ? 'found' : 'MISSING', envExists)
if (!envExists) {
  const envExample = join(CWD, '.env.example')
  if (existsSync(envExample)) {
    run(`copy "${envExample}" "${envPath}"`, 'Copy .env.example → .env', true)
  } else {
    console.log('  → Creating minimal .env...')
    const minimalEnv = [
      'MONGODB_URI="mongodb://localhost:27017/reqpilot_ai"',
      'NEXT_PUBLIC_APP_URL="http://localhost:3000"',
      'JWT_SECRET="reqpilot-jwt-secret-change-in-production-min-32-chars!!"',
      'JWT_EXPIRES_IN="7d"',
      'GEMINI_API_KEY=""',
      'GEMINI_MODEL="gemini-3.5-flash"',
      'GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"',
      'GOOGLE_CLIENT_SECRET="your-google-client-secret"',
      'NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"',
    ].join('\n')
    writeFileSync(envPath, minimalEnv, 'utf-8')
    console.log('    ✔ Created minimal .env')
  }
}

// 3. node_modules
const nmExists = existsSync(join(CWD, 'node_modules'))
log('node_modules', nmExists ? 'found' : 'MISSING', nmExists)
if (!nmExists) {
  run('npm install', 'Installing dependencies', true)
}

// 4. MongoDB driver
const mongoExists = existsSync(join(CWD, 'node_modules', 'mongodb'))
log('mongodb driver', mongoExists ? 'installed' : 'MISSING', mongoExists)
if (!mongoExists) {
  run('npm install mongodb', 'Installing mongodb driver', true)
}

// 5. Database URL
const dbUrl = readEnv('MONGODB_URI')
log('MONGODB_URI', dbUrl ? 'configured' : 'not set', !!dbUrl)

// 6. (MongoDB has no schema push step)

// 7. JWT
const jwtSecret = readEnv('JWT_SECRET')
log('JWT_SECRET', jwtSecret ? 'configured' : 'not set', !!jwtSecret)

// 8. Gemini
const geminiKey = readEnv('GEMINI_API_KEY')
const geminiModel = readEnv('GEMINI_MODEL')
log('GEMINI_API_KEY', geminiKey ? 'configured' : 'not set (AI disabled)', !!geminiKey)
log('GEMINI_MODEL', geminiModel || 'default (gemini-3.5-flash)', true)

// 9. Remove .next
const nextPath = join(CWD, '.next')
if (existsSync(nextPath)) {
  run('rmdir /s /q "' + nextPath + '"', 'Cleaning .next cache', false)
}

// 10. Rebuild
run('npx next build', 'Building project (production)', false)

console.log()
if (exitCode === 0) {
  console.log('  ✔ Doctor: All checks passed. Run npm run dev to start.\n')
} else {
  console.log(`  ✘ Doctor: Some issues remain. Review above.\n`)
}
process.exit(exitCode)
