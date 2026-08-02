# Database Architecture

> Complete documentation of the ReqPilot AI PostgreSQL schema — 17 models, 8 enums, and 30+ indexes.
> Designed for multi-tenant isolation, audit tracking, and AI-powered requirements management.

---

## Table of Contents

1. [Core Domain (11 models)](#core-domain)
    - Organization, User, Project, Requirement, Conversation, Message, Document, Diagram, Meeting, MeetingTranscript, Export
2. [Supporting Models (6 models)](#supporting-models)
    - Template, Notification, ActivityLog, Comment, DocumentVersion, DocumentShareLink, Session
3. [Enums](#enums)
4. [Multi-Tenant Architecture](#multi-tenant-architecture)
5. [Indexing Strategy](#indexing-strategy)
6. [Relationships Summary](#relationships-summary)

---

## Core Domain

### Organization

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `name` | `String` | Organization display name |
| `slug` | `String (unique)` | URL-friendly identifier |
| `logo` | `String?` | Avatar/logo URL |
| `createdAt` | `DateTime` | Auto-generated |
| `updatedAt` | `DateTime` | Auto-generated |

**Relationships:** `users`, `projects`, `templates`, `documents`, `conversations`, `meetings`, `diagrams`

**Purpose:** Multi-tenant root. Every resource belongs to an organization. Queries filter by `organizationId` to enforce tenant isolation.

---

### User

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `email` | `String (unique)` | Login identifier |
| `name` | `String?` | Display name |
| `avatarUrl` | `String?` | Avatar image URL |
| `passwordHash` | `String?` | bcrypt hash (null for Google-only accounts) |
| `googleId` | `String? (unique)` | Google OAuth subject ID |
| `role` | `UserRole` (`MEMBER`) | ADMIN, MEMBER, or VIEWER |
| `resetToken` | `String?` | Password reset token |
| `resetTokenExp` | `DateTime?` | Reset token expiry |
| `organizationId` | `String?` | FK → Organization |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `organization`, `ownedProjects` (ProjectOwner), `assignedProjects` (AssignedUsers), `conversations`, `documents`, `meetings`, `diagrams`, `exports`, `notifications`, `activityLogs`, `createdRequirements`, `templates`, `comments`, `documentVersions`, `documentShareLinks`, `sessions`

**Indexes:** `email`, `organizationId`, `googleId`

---

### Project

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `name` | `String` | Project name |
| `description` | `String?` | Project description |
| `status` | `ProjectStatus` (`ACTIVE`) | DRAFT, ACTIVE, COMPLETED, ARCHIVED |
| `priority` | `Priority` (`MEDIUM`) | LOW, MEDIUM, HIGH, CRITICAL |
| `progress` | `Int` (`0`) | Completion percentage (0–100) |
| `dueDate` | `DateTime?` | Target completion date |
| `organizationId` | `String` | FK → Organization |
| `ownerId` | `String` | FK → User (ProjectOwner) |
| `templateId` | `String?` | FK → Template |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `organization`, `owner`, `members` (M:N via AssignedUsers), `requirements`, `documents`, `conversations`, `meetings`, `diagrams`, `exports`, `activityLogs`, `template`

**Indexes:** `organizationId`, `ownerId`, `status`, `(organizationId, status)`

---

### Requirement

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `title` | `String` | Requirement title |
| `description` | `String?` | Detailed description |
| `type` | `RequirementType` | FUNCTIONAL, NON_FUNCTIONAL, BUSINESS, TECHNICAL, USER_STORY, ACCEPTANCE_CRITERIA |
| `status` | `RequirementStatus` (`DRAFT`) | DRAFT, REVIEW, APPROVED, REJECTED, IMPLEMENTED, VERIFIED |
| `priority` | `Priority` (`MEDIUM`) | |
| `projectId` | `String` | FK → Project |
| `parentId` | `String?` | Self-referencing FK → Requirement (parent-child hierarchy) |
| `createdById` | `String` | FK → User (CreatedRequirements) |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `project`, `parent`, `children` (self-referencing hierarchy), `createdBy`, `comments`

**Indexes:** `projectId`, `parentId`, `status`, `(projectId, status)`

---

### Conversation

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `title` | `String` | Conversation topic |
| `userId` | `String` | FK → User (initiator) |
| `projectId` | `String?` | FK → Project (nullable for general Q&A) |
| `organizationId` | `String?` | FK → Organization |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `user`, `project`, `organization`, `messages`

**Indexes:** `userId`, `projectId`, `organizationId`, `updatedAt`

---

### Message

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `role` | `String` | `'user'`, `'assistant'`, or `'system'` |
| `content` | `String` | Message body |
| `conversationId` | `String` | FK → Conversation |
| `createdAt` | `DateTime` | |

**Relationships:** `conversation`

**Indexes:** `conversationId`, `createdAt`

---

### Document

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `title` | `String` | Document title |
| `type` | `String` | `'executive-summary'`, `'scope'`, `'vision'`, `'srs'`, etc. |
| `content` | `String` | Markdown content |
| `organizationId` | `String` | FK → Organization |
| `createdById` | `String` | FK → User |
| `projectId` | `String?` | FK → Project |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `organization`, `createdBy`, `project`, `versions`, `shareLinks`

**Unique:** `(type, organizationId)` — one document of each type per org

**Indexes:** `organizationId`, `projectId`, `createdById`

---

### Diagram

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `title` | `String` | Diagram name |
| `type` | `DiagramType` | ER_DIAGRAM, UML_CLASS, UML_SEQUENCE, UML_USE_CASE, FLOWCHART, ARCHITECTURE, MIND_MAP, GANTT, CUSTOM |
| `description` | `String?` | Optional description |
| `definition` | `String` | Mermaid or PlantUML source |
| `svgUrl` | `String?` | Rendered SVG URL |
| `projectId` | `String` | FK → Project |
| `createdById` | `String` | FK → User |
| `organizationId` | `String?` | FK → Organization |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `project`, `createdBy`, `organization`

**Indexes:** `projectId`, `type`, `organizationId`, `createdById`

---

### Meeting

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `title` | `String` | Meeting title |
| `status` | `MeetingStatus` (`ACTIVE`) | ACTIVE, PAUSED, COMPLETED |
| `summary` | `String?` | AI-generated summary |
| `duration` | `Int` (`0`) | Duration in seconds |
| `userId` | `String` | FK → User (host) |
| `projectId` | `String?` | FK → Project |
| `organizationId` | `String?` | FK → Organization |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `user`, `project`, `organization`, `transcripts`

**Indexes:** `userId`, `projectId`, `organizationId`, `updatedAt`

---

### MeetingTranscript

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `role` | `String` | `'user'` or `'assistant'` |
| `content` | `String` | Transcript text |
| `meetingId` | `String` | FK → Meeting |
| `createdAt` | `DateTime` | |

**Relationships:** `meeting`

**Indexes:** `meetingId`, `createdAt`

**Table name:** `meeting_transcripts`

---

### Export

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `format` | `ExportFormat` | PDF, DOCX, CSV, JSON, MARKDOWN, HTML |
| `status` | `ExportStatus` (`PENDING`) | PENDING, PROCESSING, COMPLETED, FAILED |
| `config` | `Json?` | `{ includeDiagrams, includeComments, template, ... }` |
| `fileUrl` | `String?` | URL to generated file |
| `fileSize` | `Int?` | File size in bytes |
| `error` | `String?` | Error message if FAILED |
| `projectId` | `String` | FK → Project |
| `createdById` | `String` | FK → User |
| `createdAt` | `DateTime` | |
| `completedAt` | `DateTime?` | Completion timestamp |
| `updatedAt` | `DateTime` | |

**Relationships:** `project`, `createdBy`

**Indexes:** `projectId`, `createdById`, `status`, `createdAt`

---

## Supporting Models

### Template

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `name` | `String` | Template name |
| `description` | `String?` | Description |
| `icon` | `String?` | Lucide icon name |
| `defaultStatus` | `ProjectStatus` (`ACTIVE`) | |
| `defaultPriority` | `Priority` (`MEDIUM`) | |
| `category` | `String?` | Grouping category |
| `organizationId` | `String` | FK → Organization |
| `createdById` | `String` | FK → User |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `organization`, `createdBy`, `projects`

**Indexes:** `organizationId`, `category`

---

### Notification

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `type` | `NotificationType` | See enum below |
| `title` | `String` | Short notification title |
| `message` | `String?` | Detail message |
| `read` | `Boolean` (`false`) | Read/unread flag |
| `link` | `String?` | Deep link to related entity |
| `metadata` | `Json?` | Extra data payload |
| `userId` | `String` | FK → User (recipient) |
| `createdAt` | `DateTime` | |

**Relationships:** `user`

**Indexes:** `(userId, read)`, `(userId, createdAt)`, `createdAt`

---

### ActivityLog

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `action` | `String` | `'created'`, `'updated'`, `'deleted'`, `'shared'`, `'exported'`, etc. |
| `entity` | `String` | `'project'`, `'requirement'`, `'document'`, `'diagram'`, `'meeting'`, etc. |
| `entityId` | `String?` | FK to the affected entity |
| `metadata` | `Json?` | `{ field, oldValue, newValue, ... }` |
| `projectId` | `String?` | FK → Project |
| `userId` | `String` | FK → User (actor) |
| `createdAt` | `DateTime` | |

**Relationships:** `project`, `user`

**Indexes:** `projectId`, `userId`, `(entity, entityId)`, `createdAt`

**Table name:** `activity_logs`

---

### Comment

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `content` | `String` | Comment body |
| `requirementId` | `String?` | FK → Requirement |
| `authorId` | `String` | FK → User |
| `createdAt` | `DateTime` | |
| `updatedAt` | `DateTime` | |

**Relationships:** `requirement`, `author`

**Indexes:** `requirementId`, `authorId`

---

### DocumentVersion

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `documentId` | `String` | FK → Document |
| `content` | `String` | Snapshot of document content |
| `version` | `Int` | Version number |
| `createdById` | `String` | FK → User |
| `createdAt` | `DateTime` | |

**Relationships:** `document`, `createdBy`

**Unique:** `(documentId, version)`

**Indexes:** `documentId`

**Table name:** `document_versions`

---

### DocumentShareLink

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `documentId` | `String` | FK → Document |
| `token` | `String (unique, cuid)` | Share URL token |
| `expiresAt` | `DateTime?` | Expiration (null = never) |
| `createdAt` | `DateTime` | |
| `createdById` | `String` | FK → User |

**Relationships:** `document`, `createdBy`

**Indexes:** `token`, `documentId`

**Table name:** `document_share_links`

---

### Session

| Field | Type | Description |
|---|---|---|
| `id` | `String (cuid)` | Primary key |
| `userId` | `String` | FK → User |
| `refreshToken` | `String (unique)` | Long-lived refresh token |
| `userAgent` | `String?` | Browser/device info |
| `ipAddress` | `String?` | Client IP |
| `expiresAt` | `DateTime` | Session expiry |
| `createdAt` | `DateTime` | |

**Relationships:** `user`

**Indexes:** `userId`, `refreshToken`

---

## Enums

### UserRole
| Value | Description |
|---|---|
| `ADMIN` | Full system access |
| `MEMBER` | Standard user |
| `VIEWER` | Read-only access |

### ProjectStatus
| Value | Description |
|---|---|
| `DRAFT` | Being planned |
| `ACTIVE` | In progress |
| `COMPLETED` | Finished |
| `ARCHIVED` | Read-only archive |

### Priority
| Value | Description |
|---|---|
| `LOW` | Nice to have |
| `MEDIUM` | Important |
| `HIGH` | Critical path |
| `CRITICAL` | Blocking |

### RequirementType
| Value | Description |
|---|---|
| `FUNCTIONAL` | System behavior |
| `NON_FUNCTIONAL` | Performance, security, etc. |
| `BUSINESS` | Business rules |
| `TECHNICAL` | Implementation constraints |
| `USER_STORY` | As a/I want/So that |
| `ACCEPTANCE_CRITERIA` | Pass/fail conditions |

### RequirementStatus
| Value | Description |
|---|---|
| `DRAFT` | Being written |
| `REVIEW` | Under review |
| `APPROVED` | Accepted |
| `REJECTED` | Declined |
| `IMPLEMENTED` | Built |
| `VERIFIED` | Tested and confirmed |

### MeetingStatus
| Value | Description |
|---|---|
| `ACTIVE` | Live recording |
| `PAUSED` | Paused |
| `COMPLETED` | Ended |

### DiagramType
| Value | Description |
|---|---|
| `ER_DIAGRAM` | Entity-relationship |
| `UML_CLASS` | Class diagram |
| `UML_SEQUENCE` | Sequence diagram |
| `UML_USE_CASE` | Use case diagram |
| `FLOWCHART` | Process flow |
| `ARCHITECTURE` | System architecture |
| `MIND_MAP` | Brainstorming |
| `GANTT` | Timeline |
| `CUSTOM` | Other |

### ExportFormat
| Value | Description |
|---|---|
| `PDF` | Portable Document Format |
| `DOCX` | Microsoft Word |
| `CSV` | Comma-separated values |
| `JSON` | JSON export |
| `MARKDOWN` | Markdown file |
| `HTML` | HTML document |

### ExportStatus
| Value | Description |
|---|---|
| `PENDING` | Queued |
| `PROCESSING` | In progress |
| `COMPLETED` | Done |
| `FAILED` | Error occurred |

### NotificationType
| Value | Description |
|---|---|
| `PROJECT_INVITE` | Added to project |
| `REQUIREMENT_UPDATE` | Requirement changed |
| `DOCUMENT_SHARED` | Document shared |
| `MEETING_SUMMARY` | Summary available |
| `EXPORT_READY` | Export completed |
| `COMMENT_MENTION` | @mentioned in comment |
| `STATUS_CHANGE` | Status changed |
| `DEADLINE_REMINDER` | Due date approaching |
| `SYSTEM` | System notification |

---

## Multi-Tenant Architecture

Tenant isolation is achieved through **implicit scoping** via `organizationId`:

1. **Organization** is the root tenant entity
2. All core models (User, Project, Requirement, Document, Conversation, Meeting, Diagram) carry an `organizationId` FK
3. Every API query must filter by `organizationId = currentUser.organizationId`
4. Cross-tenant access is impossible by design — no model references entities outside its org

```
Organization ─┬── User
              ├── Project ─┬── Requirement
              │            ├── Document
              │            ├── Conversation ─── Message
              │            ├── Meeting ───────── MeetingTranscript
              │            ├── Diagram
              │            └── Export
              ├── Template
              └── Document (org-level docs)
```

---

## Indexing Strategy

| Pattern | Example | Purpose |
|---|---|---|
| FK indexes | `projectId`, `userId`, `organizationId` | Accelerate JOINs and CASCADE lookups |
| Composite indexes | `(organizationId, status)`, `(userId, read)` | Cover common filtered queries |
| Sort indexes | `createdAt`, `updatedAt` | Optimize ORDER BY (feed, history) |
| Unique constraints | `email`, `googleId`, `slug`, `(type, organizationId)` | Enforce business rules |
| Lookup indexes | `token`, `refreshToken`, `entity + entityId` | Fast by-token and polymorphic lookups |

---

## Relationships Summary

### One-to-Many (17)

| Parent | Child | FK Field |
|---|---|---|
| Organization | User | `userId.organizationId` |
| Organization | Project | `project.organizationId` |
| Organization | Template | `template.organizationId` |
| Organization | Document | `document.organizationId` |
| Organization | Conversation | `conversation.organizationId` |
| Organization | Meeting | `meeting.organizationId` |
| Organization | Diagram | `diagram.organizationId` |
| User | Project (owned) | `project.ownerId` |
| User | Conversation | `conversation.userId` |
| User | Meeting | `meeting.userId` |
| User | Export | `export.createdById` |
| User | Notification | `notification.userId` |
| User | ActivityLog | `activityLog.userId` |
| User | Session | `session.userId` |
| Project | Requirement | `requirement.projectId` |
| Project | Diagram | `diagram.projectId` |
| Project | Export | `export.projectId` |
| Conversation | Message | `message.conversationId` |
| Meeting | MeetingTranscript | `meetingTranscript.meetingId` |
| Document | DocumentVersion | `documentVersion.documentId` |
| Document | DocumentShareLink | `documentShareLink.documentId` |
| Requirement | Comment | `comment.requirementId` |
| Requirement | Requirement (child) | `requirement.parentId` |

### Many-to-Many (1)

| Left | Right | Through |
|---|---|---|
| User | Project | AssignedUsers (implicit via `memberId` in `Project`) |

### Self-Referencing (1)

| Model | Field | Purpose |
|---|---|---|
| Requirement | `parentId → id` | Hierarchical breakdown (parent → children) |
