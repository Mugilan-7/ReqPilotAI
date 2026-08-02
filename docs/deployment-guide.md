# ReqPilot AI — Deployment Guide

Comprehensive guide to deploying the full application: frontend (Vercel), backend (Railway), database (Neon PostgreSQL), and storage (Cloudinary for future use).

---

## Architecture

```
User ──HTTPS──► Vercel (Frontend + Next.js API Routes)
                   │
                   │ HTTPS (optional - for external API consumers)
                   ▼
               Railway (Express Backend API)
                   │
                   │ TLS/5432
                   ▼
              Neon PostgreSQL
```

The frontend (Next.js) includes its own API routes (`src/app/api/`) that use Prisma to interact with the database directly. The Express backend in `backend/` is a separate Clean Architecture API that can be deployed alongside for external API consumption.

---

## Prerequisites

| Service | Account Required | Cost |
|---------|-----------------|------|
| [Vercel](https://vercel.com) | GitHub OAuth | Free tier |
| [Railway](https://railway.app) | GitHub OAuth | Free $5 credit |
| [Neon](https://neon.tech) | GitHub OAuth | Free tier |
| [Cloudinary](https://cloudinary.com) | Email signup | Free tier |
| [OpenAI](https://platform.openai.com) | Email signup | Pay-as-you-go ~$5 |
| [SendGrid](https://sendgrid.com) or [Resend](https://resend.com) | Email signup | Free tier (100 emails/day) |

---

## Step 1: Database — Neon PostgreSQL

### 1.1 Create a Neon project

1. Go to [neon.tech](https://neon.tech) and sign in with GitHub
2. Click **Create a project**
3. Name: `reqpilot-ai`
4. Region: choose closest to you (e.g., `US East (Ohio)`)
5. Click **Create project**

### 1.2 Get the connection string

1. In your Neon project dashboard, click **Connect**
2. Copy the **Connection string** (it looks like:)
   ```
   postgresql://username:password@ep-example-123456.us-east-2.aws.neon.tech/reqpilot?sslmode=require
   ```
3. Save this as `DATABASE_URL` — you'll use it in multiple places

### 1.3 Set up Prisma migrations

Once the database is connected, run:

```bash
# Install dependencies
npm ci

# Generate Prisma client
npx prisma generate

# Apply migrations
npx prisma migrate deploy

# Seed the database
npx prisma db seed
```

---

## Step 2: Backend — Railway

### 2.1 Create a Railway project

1. Go to [railway.app](https://railway.app) and sign in with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
3. Select `ReqPilotAI` repository
4. Railway will auto-detect the `railway.json` and `backend/Dockerfile`

### 2.2 Configure service settings

1. In Railway dashboard, click on your deployed service
2. Go to **Settings** → **General**
3. Set **Root Directory** to `backend/` (important for Docker build context)
4. Under **Deploy**, the health check path is `/health`

### 2.3 Set environment variables

In Railway dashboard → **Variables**, add:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `4000` |
| `DATABASE_URL` | Your Neon connection string |
| `JWT_SECRET` | Generate with: `openssl rand -hex 64` |
| `JWT_EXPIRES_IN` | `7d` |
| `NEXT_PUBLIC_APP_URL` | `https://reqpilot-ai.vercel.app` |
| `CORS_ORIGIN` | `https://reqpilot-ai.vercel.app` |
| `GOOGLE_CLIENT_ID` | Your Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Your Google OAuth client secret |
| `SMTP_HOST` | `smtp.sendgrid.net` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | `apikey` |
| `SMTP_PASS` | Your SendGrid API key |
| `SMTP_FROM` | `noreply@reqpilot.ai` |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o-mini` |
| `LLM_PROVIDER` | `openai` |

### 2.4 Deploy

Railway auto-deploys on every push to `main`. You can also trigger a manual deploy:

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link to project
railway link

# Deploy
railway up
```

### 2.5 Verify backend

```bash
curl https://your-project.up.railway.app/health
# {"status":"ok","timestamp":"2026-07-04T..."}

curl https://your-project.up.railway.app/api-docs
# Should return Swagger UI HTML
```

---

## Step 3: Frontend — Vercel

### 3.1 Create a Vercel project

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New** → **Project**
3. Import `ReqPilotAI` repository
4. Framework preset: **Next.js** (auto-detected)

### 3.2 Configure build settings

The `vercel.json` at project root already configures:

```json
{
  "framework": "nextjs",
  "installCommand": "npm install",
  "buildCommand": "npx prisma generate && next build",
  "outputDirectory": ".next"
}
```

### 3.3 Set environment variables

In Vercel project dashboard → **Settings** → **Environment Variables**, add:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `JWT_SECRET` | Same value used in Railway |
| `JWT_EXPIRES_IN` | `7d` |
| `NEXT_PUBLIC_APP_URL` | `https://reqpilot-ai.vercel.app` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Your Google OAuth client ID |
| `GOOGLE_CLIENT_ID` | Same value |
| `GOOGLE_CLIENT_SECRET` | Your Google OAuth client secret |
| `SMTP_HOST` | `smtp.sendgrid.net` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | `apikey` |
| `SMTP_PASS` | Your SendGrid API key |
| `SMTP_FROM` | `noreply@reqpilot.ai` |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o-mini` |
| `LLM_PROVIDER` | `openai` |

### 3.4 Deploy

Vercel auto-deploys on every push to `main`. For manual deploy:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### 3.5 Verify frontend

```bash
curl https://reqpilot-ai.vercel.app
# Should return the Next.js landing page
```

---

## Step 4: Google OAuth Configuration

### 4.1 Create Google OAuth credentials

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project or select existing
3. **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Application type: **Web application**
6. Name: `ReqPilot AI`
7. **Authorized JavaScript origins**:
   - `https://reqpilot-ai.vercel.app`
   - `http://localhost:3000` (for local dev)
8. **Authorized redirect URIs**:
   - `https://reqpilot-ai.vercel.app/api/auth/google/callback`
   - `http://localhost:3000/api/auth/google/callback`

### 4.2 Copy credentials

- **Client ID**: Set as `NEXT_PUBLIC_GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_ID`
- **Client Secret**: Set as `GOOGLE_CLIENT_SECRET`

---

## Step 5: Email Service — SendGrid (or Resend)

### 5.1 Set up SendGrid

1. Sign up at [sendgrid.com](https://sendgrid.com)
2. Create sender: **Settings** → **Sender Authentication** → verify a domain or single sender
3. Create API key: **Settings** → **API Keys** → **Create API Key** (Full Access)
4. Copy the API key as `SMTP_PASS`

### 5.2 Configure environment

| Environment Variable | SendGrid Value |
|---------------------|----------------|
| `SMTP_HOST` | `smtp.sendgrid.net` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | `apikey` |
| `SMTP_PASS` | Your SendGrid API key |

**Alternative — Resend** (simpler):

| Environment Variable | Resend Value |
|---------------------|---------------|
| `SMTP_HOST` | `smtp.resend.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | `resend` |
| `SMTP_PASS` | Your Resend API key |

---

## Step 6: OpenAI Configuration

### 6.1 Get API key

1. Go to [platform.openai.com](https://platform.openai.com)
2. **API Keys** → **Create new secret key**
3. Copy key, set as `OPENAI_API_KEY`

### 6.2 Model selection

| Model | Use Case | Cost |
|-------|----------|------|
| `gpt-4o-mini` | Default — Business Analyst, Voice Meetings, Document Generation | ~$0.15/1M input |
| `gpt-4o` | Higher quality document generation | ~$2.50/1M input |

---

## Step 7: GitHub Actions — CI/CD

### 7.1 Add repository secrets

In GitHub repository → **Settings** → **Secrets and variables** → **Actions**, add:

| Secret | Value |
|--------|-------|
| `DATABASE_URL` | Neon connection string |
| `JWT_SECRET` | Same as above |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXT_PUBLIC_APP_URL` | `https://reqpilot-ai.vercel.app` |
| `VERCEL_TOKEN` | Vercel account token |
| `VERCEL_ORG_ID` | Vercel org ID (from `vercel.json` or `vercel list`) |
| `VERCEL_PROJECT_ID` | Vercel project ID |
| `RAILWAY_TOKEN` | Railway account token |

### 7.2 Workflow structure

The CI/CD pipeline (`.github/workflows/deploy.yml`) runs:

1. **Lint & TypeCheck** — ESLint + TypeScript on every PR/push
2. **Build Test** — Builds Next.js against a temporary PostgreSQL
3. **Backend Build** — Builds Express backend separately
4. **Deploy Frontend** — Deploys to Vercel (main only)
5. **Deploy Backend** — Deploys to Railway (main only)
6. **Migrate Database** — Runs `prisma migrate deploy` on production DB (main only)

### 7.3 Getting Vercel tokens

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Get token (from ~/.vercel/token or generate at vercel.com/settings/tokens)

# Get org and project IDs
vercel list
vercel project ls
```

### 7.4 Getting Railway token

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Generate token
railway token
```

---

## Step 8: Storage — Cloudinary (Optional)

### 8.1 Set up Cloudinary

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. From dashboard, get:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

### 8.2 Environment variables

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your cloud name |
| `CLOUDINARY_API_KEY` | Your API key |
| `CLOUDINARY_API_SECRET` | Your API secret |

---

## Step 9: Production Verification

### 9.1 Frontend checks

```bash
# Landing page loads
curl -s -o /dev/null -w "%{http_code}" https://reqpilot-ai.vercel.app
# Expected: 200

# Login page
curl -s -o /dev/null -w "%{http_code}" https://reqpilot-ai.vercel.app/login
# Expected: 200

# API health (via Next.js API route)
curl -s https://reqpilot-ai.vercel.app/api/auth/me
# Expected: {"success":false,"error":"Authentication required"}
# (401 is correct — not logged in)
```

### 9.2 Backend checks

```bash
# Health check
curl https://your-project.up.railway.app/health

# Swagger docs
curl -s -o /dev/null -w "%{http_code}" https://your-project.up.railway.app/api-docs
# Expected: 200

# API login
curl -s -X POST https://your-project.up.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrong"}'
# Expected: {"success":false,"error":"Invalid credentials"}
```

### 9.3 End-to-end user flow

1. Open `https://reqpilot-ai.vercel.app`
2. Click **Sign up** → create account
3. Check email for welcome message
4. Log in → redirected to dashboard
5. Create a project
6. Use **AI Business Analyst** at `/ai-analyst`
7. Start a **Voice Meeting** at `/meetings`
8. Generate **Documents** at `/documents`
9. View **Diagrams** at `/diagrams`

### 9.4 SSL/TLS verification

```bash
# Vercel (auto HTTPS)
curl -vI https://reqpilot-ai.vercel.app 2>&1 | grep -i "strict-transport-security"

# Railway (auto HTTPS with custom domain)
curl -vI https://your-project.up.railway.app 2>&1 | grep -i "strict-transport-security"
```

Both should return `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

---

## Step 10: Custom Domain (Optional)

### Vercel

1. Go to Vercel project → **Settings** → **Domains**
2. Add your domain (e.g., `app.reqpilot.ai`)
3. Update DNS: add CNAME record pointing to `cname.vercel-dns.com`

### Railway

1. Go to Railway project → **Settings** → **Domains**
2. Add your domain (e.g., `api.reqpilot.ai`)
3. Update DNS: add CNAME record pointing to `railway.app`

### Update environment variables

After setting custom domains, update:

```bash
NEXT_PUBLIC_APP_URL=https://app.reqpilot.ai
CORS_ORIGIN=https://app.reqpilot.ai
```

---

## Troubleshooting

### Build fails on Vercel

**Problem**: `prisma generate` fails or times out
**Solution**: Check that `DATABASE_URL` is set in Vercel environment variables. For builds, Prisma generates the client without connecting to the database — but it still needs the env var to resolve the datasource URL. If the database is unreachable during build, set a dummy valid URL temporarily:

```
DATABASE_URL="postgresql://p:p@localhost:5432/dummy?schema=public&connect_timeout=5"
```

### Backend health check fails on Railway

**Problem**: Railway reports `UNHEALTHY` status
**Solution**:
1. Check Railway logs: `railway logs`
2. Verify `DATABASE_URL` is correct and Neon allows connections from Railway IPs
3. Ensure `PORT` env var matches the Express listen port (4000)
4. If using Docker, verify `EXPOSE 4000` matches the app

### Database connection refused

**Problem**: Prisma can't connect to Neon
**Solution**:
1. In Neon dashboard → **Settings** → **IP Allow**, ensure `Allow all` (or add Railway IPs)
2. Verify `sslmode=require` is in the connection string
3. Check if the database is suspended (Neon free tier auto-suspends after 5 min of inactivity)

### CORS errors from frontend

**Problem**: Browser shows CORS errors when frontend calls Railway API
**Solution**:
1. Verify `CORS_ORIGIN` matches the frontend URL exactly (no trailing slash)
2. If using a custom domain, update `CORS_ORIGIN`
3. The frontend uses Next.js API routes (same-origin) — CORS only matters for direct Railway API access

### Google OAuth redirect_uri mismatch

**Problem**: Google shows "redirect_uri_mismatch" error
**Solution**:
1. Go to Google Cloud Console → **Credentials**
2. Edit your OAuth client ID
3. Add the exact URL to **Authorized redirect URIs**:
   - `https://reqpilot-ai.vercel.app/api/auth/google/callback`
4. Wait 5 minutes for Google to propagate changes

### Email not sending

**Problem**: Password reset or welcome emails not delivered
**Solution**:
1. Check SendGrid dashboard → **Activity** for delivery status
2. Verify sender is authenticated in SendGrid
3. Check spam folder
4. For development, use [Mailtrap](https://mailtrap.io) as SMTP

---

## Environment Variables Reference

### Required (app will fail startup if missing in production)

| Variable | Used By | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | Frontend + Backend | PostgreSQL connection |
| `JWT_SECRET` | Frontend + Backend | JWT signing key (min 32 chars) |

### Required for features

| Variable | Used By | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_APP_URL` | Frontend + Backend | Public URL for links & CORS |
| `GOOGLE_CLIENT_ID` | Backend | Google OAuth server-side |
| `GOOGLE_CLIENT_SECRET` | Backend | Google OAuth secret |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Frontend | Google OAuth client-side |
| `SMTP_HOST` | Both | Email server host |
| `SMTP_PORT` | Both | Email server port |
| `SMTP_USER` | Both | Email server user |
| `SMTP_PASS` | Both | Email server password |
| `SMTP_FROM` | Both | From address for emails |
| `OPENAI_API_KEY` | Both | AI features (Analyst, Voice, Docs) |
| `CORS_ORIGIN` | Backend | Allowed CORS origin |

### Optional

| Variable | Default | Purpose |
|----------|---------|---------|
| `JWT_EXPIRES_IN` | `7d` | JWT token duration |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model to use |
| `LLM_PROVIDER` | `openai` | LLM backend |
| `PORT` | `4000` | Express server port |

---

## File Reference

| File | Purpose |
|------|---------|
| `vercel.json` | Vercel deployment config |
| `railway.json` | Railway deployment config |
| `backend/Dockerfile` | Multi-stage Docker build for backend |
| `backend/nixpacks.toml` | Railway Nixpacks config (fallback) |
| `.github/workflows/deploy.yml` | GitHub Actions CI/CD pipeline |
| `backend/src/app.ts` | Express app with CORS + security headers |
| `backend/src/config/env.ts` | Env var validation with production fail-fast |
| `next.config.ts` | Next.js image domains + server actions config |
| `docs/deployment-guide.md` | This file |

---

## Monitoring (Optional but Recommended)

### Error tracking (Sentry)

1. Sign up at [sentry.io](https://sentry.io)
2. Create a project → **Next.js** for frontend, **Node.js** for backend
3. Install: `npm install @sentry/nextjs @sentry/node`
4. Set `SENTRY_DSN` in environment variables

### Uptime monitoring (Better Uptime or UptimeRobot)

1. Create a monitor for `https://reqpilot-ai.vercel.app`
2. Create a monitor for `https://your-project.up.railway.app/health`
3. Set up Slack/Email alerts for downtime
