import express from 'express'
import cors from 'cors'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './swagger/swagger'
import routes from './routes'
import { errorHandler } from './middlewares/errorHandler'
import { notFound } from './middlewares/notFound'
import { env } from './config/env'

const app = express()

// Trust proxy (for Railway, Vercel, reverse proxies)
app.set('trust proxy', 1)

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload')
  next()
})

// CORS
const corsOrigin = env.CORS_ORIGIN || env.APP_URL
app.use(
  cors({
    origin: env.NODE_ENV === 'production' ? [corsOrigin, /\.vercel\.app$/] : '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
    exposedHeaders: ['Set-Cookie'],
  }),
)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Swagger docs
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'ReqPilot AI API Docs',
  }),
)

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Swagger JSON endpoint
app.get('/api-docs.json', (_req, res) => {
  res.json(swaggerSpec)
})

// API routes
app.use('/api', routes)

// Error handling
app.use(notFound)
app.use(errorHandler)

export default app
