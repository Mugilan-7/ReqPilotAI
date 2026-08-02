import { spawn } from 'child_process'
import { createServer } from 'net'
import { join } from 'path'

const CWD = process.cwd()

function isPortInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(true))
    server.once('listening', () => {
      server.close()
      resolve(false)
    })
    server.listen(port, '127.0.0.1')
  })
}

async function main() {
  const preferredPort = parseInt(process.env.PORT || '3000', 10)
  let port = preferredPort

  const inUse = await isPortInUse(port)
  if (inUse) {
    port = preferredPort + 1
    console.log(`\n  ⚠ Port ${preferredPort} is in use. Using port ${port} instead.\n`)
  }

  console.log(`\n  → Starting Next.js on http://localhost:${port}\n`)

  const nextBin = join(CWD, 'node_modules', 'next', 'dist', 'bin', 'next')
  const child = spawn(process.execPath, [nextBin, 'dev', '-p', String(port)], {
    cwd: CWD,
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port) },
  })

  child.on('error', (err) => {
    console.error('Failed to start Next.js:', err.message)
    console.error('Falling back to direct launch...')
    const fallback = spawn(
      join(CWD, 'node_modules', '.bin', 'next.cmd'),
      ['dev', '-p', String(port)],
      { cwd: CWD, stdio: 'inherit', shell: true },
    )
    fallback.on('exit', (code) => process.exit(code ?? 0))
  })

  child.on('exit', (code) => {
    process.exit(code ?? 0)
  })
}

main().catch((err) => {
  console.error('Failed to start dev server:', err)
  process.exit(1)
})
