# Deployment Checklist

## Pre-Deployment

### Code Quality
- [ ] `npm run build` passes with zero errors
- [ ] `npm run lint` passes with zero errors
- [ ] TypeScript strict mode enabled, no `any` types
- [ ] All new features have loading and error states
- [ ] All console.log statements removed

### Configuration
- [ ] `.env` file has all required variables:
  - `DATABASE_URL` — PostgreSQL connection string
  - `JWT_SECRET` — Random 64-character string
  - `NEXT_PUBLIC_APP_URL` — Application base URL
  - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth client ID
  - `OPENAI_API_KEY` — OpenAI API key
  - `OPENAI_MODEL` — Model name (default: gpt-4o-mini)
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Email credentials
  - `SMTP_FROM` — From email address
- [ ] All secrets are in environment variables, not in code
- [ ] `.env.example` is updated with all new variables

### Database
- [ ] Prisma migrations generated: `npx prisma migrate dev --name <name>`
- [ ] Migrations applied to staging database
- [ ] Seed data created: `npx prisma db seed`
- [ ] Database backup taken before migration
- [ ] Rollback migration prepared (if applicable)

### Testing
- [ ] Auth flows tested (signup, login, Google OAuth, password reset)
- [ ] AI Business Analyst flow tested end-to-end
- [ ] Voice meetings tested (start, pause, resume, end, summary)
- [ ] Document generation tested with at least 3 document types
- [ ] Export ZIP tested
- [ ] Error states verified (network error, empty data, API error)

## Deployment Steps

### Build & Package
1. ```bash
   npm run build
   ```
2. Verify `.next/` output directory exists
3. Check static pages are generated correctly
4. ```bash
   npm run lint
   ```

### Deploy Frontend (Vercel)
1. Push to production branch (`main` or `production`)
2. Vercel auto-deploys via GitHub integration
3. Verify deployment in Vercel dashboard
4. Check environment variables are set in Vercel project settings

### Deploy Backend (Railway/Docker)
1. ```bash
   cd backend
   npm run build
   ```
2. Start the server:
   ```bash
   npm run start
   ```
3. Verify health endpoint: `GET /api/health`
4. Check Swagger UI: `http://localhost:4000/api-docs`

### Database Migration (Production)
1. Backup current database
2. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```
3. Verify schema matches:
   ```bash
   npx prisma db push --accept-data-loss --dry-run
   ```
4. Run seed (if needed):
   ```bash
   npx prisma db seed
   ```

## Post-Deployment

### Verification
- [ ] Homepage loads without errors
- [ ] Login flow works end-to-end
- [ ] Google OAuth redirects correctly
- [ ] Create a test project and AI analysis
- [ ] Start a test voice meeting
- [ ] Generate a test document
- [ ] Export ZIP downloads correctly
- [ ] API returns correct responses:
  - `GET /api/auth/me` returns user profile
  - `GET /api/projects` returns project list
  - `POST /api/documents/generate` returns generated content

### Monitoring
- [ ] Error tracking configured (Better Stack, Sentry, etc.)
- [ ] Uptime monitoring active
- [ ] API response time alerts set (>500ms)
- [ ] AI response time alerts set (>5s)
- [ ] Database connection pool alerts set (>80% utilization)
- [ ] Error rate alerts set (>1% of requests)

### Security
- [ ] HTTPS enforced (Vercel handles automatically)
- [ ] JWT token expiry configured (default: 7 days)
- [ ] Rate limits in place for auth endpoints
- [ ] CORS configured for production domain
- [ ] CSP headers reviewed
- [ ] Environment variables not exposed to client
- [ ] No API keys in client-side code or git history

### Communication
- [ ] Stakeholders notified of deployment
- [ ] Release notes published
- [ ] Known issues documented
- [ ] Support contact available

## Rollback Plan

### Trigger Conditions
- Error rate > 5% within 30 minutes of deployment
- Critical feature (auth, meetings, document gen) completely broken
- Database migration failure

### Rollback Steps
1. **Frontend**: Revert Vercel deployment to previous version (instant in Vercel dashboard)
2. **Database**: Run rollback migration:
   ```bash
   npx prisma migrate down
   ```
3. **Backend**: Revert Docker image to previous tag:
   ```bash
   docker pull reqpilot-api:previous-tag
   docker stop reqpilot-api && docker run reqpilot-api:previous-tag
   ```
4. **Verify**: Smoke test critical paths
5. **Communicate**: Notify stakeholders of rollback and ETA for fix

## Environment Details

| Environment | URL | Server | Database | Node |
|-------------|-----|--------|----------|------|
| Development | http://localhost:3000 | Next.js dev server | Local Postgres (5432) | 20.x |
| Staging | https://staging.reqpilot.ai | Vercel (staging) | Railway staging | 20.x |
| Production | https://reqpilot.ai | Vercel (production) | Railway production | 20.x |
| Backend API | https://api.reqpilot.ai | Railway/Docker | Same as frontend DB | 20.x |
