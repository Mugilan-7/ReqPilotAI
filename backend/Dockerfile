FROM node:22-alpine AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY prisma/ ./prisma/
COPY backend/package*.json ./backend/
COPY backend/tsconfig.json ./backend/
COPY backend/src/ ./backend/src/

RUN npm ci
WORKDIR /app/backend
RUN npx prisma generate --schema=../prisma/schema.prisma
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 rpuser

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/backend/package.json ./backend/package.json
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/node_modules ./backend/node_modules
COPY --from=builder /app/prisma ./prisma

USER rpuser

EXPOSE 4000

WORKDIR /app/backend

CMD ["node", "dist/index.js"]
