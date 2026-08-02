# Database SQL

## Setup
```sql
CREATE DATABASE reqpilot;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

## Enums
```sql
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MEMBER', 'VIEWER');
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED');
CREATE TYPE "MeetingStatus" AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED');
CREATE TYPE "AnalysisStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');
CREATE TYPE "ExportFormat" AS ENUM ('PDF', 'DOCX', 'CSV', 'JSON', 'MARKDOWN', 'HTML');
CREATE TYPE "ExportStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');
CREATE TYPE "NotificationType" AS ENUM ('REQUIREMENT_UPDATE', 'DOCUMENT_SHARED', 'PROJECT_INVITE', 'MEETING_SUMMARY', 'EXPORT_READY', 'STATUS_CHANGE', 'COMMENT_ADDED', 'SYSTEM');
CREATE TYPE "DiagramType" AS ENUM ('ER_DIAGRAM', 'FLOWCHART', 'ARCHITECTURE', 'UML_SEQUENCE');
CREATE TYPE "RequirementPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
```

## Tables
```sql
CREATE TABLE "Organization" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "User" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT,
    image TEXT,
    role "UserRole" NOT NULL DEFAULT 'MEMBER',
    "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Project" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    description TEXT,
    status "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
    "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Meeting" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title TEXT NOT NULL,
    status "MeetingStatus" NOT NULL DEFAULT 'ACTIVE',
    summary TEXT,
    duration INTEGER NOT NULL DEFAULT 0,
    "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "projectId" TEXT REFERENCES "Project"(id) ON DELETE SET NULL,
    "organizationId" TEXT REFERENCES "Organization"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "MeetingTranscript" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    "meetingId" TEXT NOT NULL REFERENCES "Meeting"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Document" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    content TEXT NOT NULL,
    "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,
    "createdById" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "projectId" TEXT REFERENCES "Project"(id) ON DELETE SET NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "RequirementAnalysis" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "projectIdea" TEXT NOT NULL,
    status "AnalysisStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    context JSONB,
    "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "projectId" TEXT REFERENCES "Project"(id) ON DELETE SET NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "AnalysisMessage" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB,
    "analysisId" TEXT NOT NULL REFERENCES "RequirementAnalysis"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## Indexes
```sql
CREATE INDEX "user_email_idx" ON "User"(email);
CREATE INDEX "user_org_idx" ON "User"("organizationId");
CREATE INDEX "project_org_idx" ON "Project"("organizationId");
CREATE INDEX "meeting_user_idx" ON "Meeting"("userId");
CREATE INDEX "meeting_org_idx" ON "Meeting"("organizationId");
CREATE INDEX "meeting_updated_idx" ON "Meeting"("updatedAt");
CREATE INDEX "transcript_meeting_idx" ON "MeetingTranscript"("meetingId");
CREATE INDEX "transcript_created_idx" ON "MeetingTranscript"("createdAt");
CREATE INDEX "document_org_idx" ON "Document"("organizationId");
CREATE INDEX "analysis_user_idx" ON "RequirementAnalysis"("userId");
CREATE INDEX "analysis_message_idx" ON "AnalysisMessage"("analysisId");
```

## Seed Data
```sql
INSERT INTO "Organization" (id, name, slug) VALUES
    ('org_demo', 'Demo Organization', 'demo-org');

INSERT INTO "User" (id, name, email, password, role, "organizationId") VALUES
    ('user_admin', 'Admin User', 'admin@example.com', crypt('password123', gen_salt('bf', 12)), 'ADMIN', 'org_demo'),
    ('user_member', 'Alice Analyst', 'alice@example.com', crypt('password123', gen_salt('bf', 12)), 'MEMBER', 'org_demo');
```

## Migration Notes
- All `id` columns use `gen_random_uuid()` for distributed-friendly ID generation
- Password hashing uses bcrypt with 12 salt rounds (handled by application layer, not SQL)
- JSONB is used for flexible context/metadata storage
- Timestamptz ensures timezone-aware timestamps
- CASCADE deletes ensure referential integrity cleanup
