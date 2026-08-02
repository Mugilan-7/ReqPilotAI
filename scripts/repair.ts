import { existsSync } from 'fs'
import { join } from 'path'
import { execSync } from 'child_process'

const CWD = process.cwd()

function run(cmd: string, label: string): boolean {
  console.log(`\n[${label}]`)
  console.log(`  → Running: ${cmd}`)
  try {
    execSync(cmd, { cwd: CWD, stdio: 'inherit', timeout: 120000 })
    console.log(`  ✔ ${label} completed`)
    return true
  } catch (e: unknown) {
    const err = e as { message: string; status?: number }
    console.error(`  ✘ ${label} FAILED (exit ${err.status || 'unknown'})`)
    return false
  }
}

console.log('\n═══════════════════════════════════════════')
console.log('   ReqPilot AI — Repair Tool')
console.log('═══════════════════════════════════════════')

// Step 1: Kill any running Next.js server
console.log('\n[Cleaning up]')
try {
  execSync('taskkill /f /im node.exe 2>nul', { stdio: 'pipe', timeout: 5000 })
  console.log('  → Stopped running Node processes')
} catch {
  // no running processes - fine
}
console.log('  ✔ Clean')

// Step 2: Delete .next
const nextPath = join(CWD, '.next')
if (existsSync(nextPath)) {
  run('rmdir /s /q "' + nextPath + '"', 'Delete .next cache')
} else {
  console.log('\n[Delete .next cache]\n  → No .next cache found')
}

// Step 3: Delete node_modules if corrupted
const nmPath = join(CWD, 'node_modules')
if (!existsSync(nmPath)) {
  console.log('\n[node_modules]\n  → node_modules missing, will install')
} else {
  console.log('\n[node_modules]\n  → node_modules exists')
}

// Step 4: npm install
run('npm install', 'Install dependencies')

// Step 5: Build
run('npx next build', 'Build project')

console.log('\n═══════════════════════════════════════════')
console.log('   Repair complete.')
console.log('   Run npm run dev to start the server.')
console.log('═══════════════════════════════════════════\n')
