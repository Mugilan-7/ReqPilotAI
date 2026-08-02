import app from './app'
import { env } from './config/env'

const server = app.listen(env.PORT, () => {
  console.log(`\n  🚀 ReqPilot AI Backend`)
  console.log(`  ─────────────────────`)
  console.log(`  Environment : ${env.NODE_ENV}`)
  console.log(`  Port        : ${env.PORT}`)
  console.log(`  API         : http://localhost:${env.PORT}/api`)
  console.log(`  Swagger     : http://localhost:${env.PORT}/api-docs\n`)
})

process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED REJECTION]', reason)
})

process.on('uncaughtException', (error) => {
  console.error('[UNCAUGHT EXCEPTION]', error)
  process.exit(1)
})

export default server
