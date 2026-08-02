import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'

const DOCUMENTS: Array<{ title: string; type: string; content: string }> = [
  {
    title: 'Executive Summary',
    type: 'executive-summary',
    content: `# Executive Summary

## ReqPilot AI — Intelligent Requirements Management Platform

### Overview
ReqPilot AI is a SaaS platform that empowers product teams to create, manage, and track software requirements using AI-assisted workflows. It replaces fragmented document-based processes with a centralized, collaboration-first environment.

### Problem
Product teams struggle with scattered requirements across documents, spreadsheets, and tools. This leads to missed requirements, misaligned stakeholders, delayed releases, and poor traceability from idea to deployment.

### Solution
ReqPilot AI provides an intelligent workspace where teams author requirements in markdown, collaborate in real time, run AI-powered voice meetings, generate structured specifications (SRS, user stories, acceptance criteria), and track progress through completion.

### Key Capabilities
- **AI Chat Analyst**: Natural-language Q&A over project requirements
- **Voice Meetings**: Real-time transcription and AI-generated summaries
- **Requirements Management**: Full CRUD with hierarchical decomposition, typing (functional/non-functional/business/technical), and status workflows
- **Project Dashboard**: Analytics, activity feeds, and progress tracking
- **Specifications Editor**: Markdown-based living documentation with database persistence
- **Team Collaboration**: Role-based access (Admin, Member, Viewer) with activity logging

### Target Audience
- Product Managers and Owners
- Business Analysts
- Software Engineers and Architects
- QA Engineers
- Project Managers

### Business Model
Open-source core with cloud-hosted option for teams. All features available — no artificial limits.

### Success Metrics
- 80% reduction in requirement ambiguity
- 50% faster specification generation
- 90% stakeholder alignment on first draft
- 40% reduction in project rework`,
  },
  {
    title: 'Scope',
    type: 'scope',
    content: `# Scope

## In-Scope

### Phase 1 — Foundation (MVP)
- User authentication (email/password + Google OAuth)
- Organization and team management
- Project CRUD with templates
- Requirements management with hierarchical decomposition
- AI Chat for requirements Q&A
- Voice meetings with real-time transcription
- Specifications editor (markdown with database persistence)
- Dashboard with analytics and activity feed
- Role-based access control (Admin, Member, Viewer)

### Phase 2 — Intelligence
- LLM integration for AI chat responses (OpenAI/Anthropic API)
- AI-powered requirement suggestion and conflict detection
- Automated user story generation from natural language
- Smart requirement prioritization based on effort/impact
- Sentiment analysis on stakeholder feedback

### Phase 3 — Scale
- SAML/SSO authentication
- Audit logging and compliance reports
- Advanced permission model (custom roles)
- API-first design with webhook integrations
- Requirement baselining and versioning
- Integration with Jira, Linear, Asana

## Out-of-Scope
- Native mobile applications (responsive web only)
- Offline mode
- Real-time collaborative editing (operational transforms)
- Custom workflow engine
- Natural language processing for non-English languages
- On-premise deployment (cloud-only SaaS)
- Time tracking or resource management
- Budget and cost tracking`,
  },
  {
    title: 'Vision',
    type: 'vision',
    content: `# Product Vision

## Vision Statement
*"To become the definitive AI-native platform where product teams ideate, define, and align on requirements — turning ambiguity into clarity at the speed of conversation."*

## Core Values

### AI-First Intelligence
Every feature should leverage AI to reduce friction. From chat-based Q&A to voice transcription and automated specification generation, AI is not an add-on — it is the foundation.

### Clarity Through Structure
Requirements should be hierarchical, typed, and traceable. The platform guides users from high-level epics to precise acceptance criteria, ensuring nothing is lost in translation.

### Collaboration Without Chaos
Real-time visibility into who changed what, when, and why. Activity feeds, comments, and role-based access keep teams aligned without endless email threads.

### Living Documentation
Specifications are never static — they evolve with the product. Markdown-based editing with database persistence means documentation stays alive, not archived in a PDF.

## Strategic Goals
1. **Year 1**: Acquire 1,000 active teams with 95% retention
2. **Year 2**: Achieve SOC 2 Type II compliance for organizational adoption
3. **Year 3**: Become the #1 rated requirements tool on G2

## Brand Promise
*"Stop managing requirements. Start shaping products."*`,
  },
  {
    title: 'Software Requirements Specification (SRS)',
    type: 'srs',
    content: `# Software Requirements Specification (SRS)
## ReqPilot AI — Version 1.0

### 1. Introduction

#### 1.1 Purpose
This document specifies the functional and non-functional requirements for ReqPilot AI, an intelligent requirements management platform.

#### 1.2 Intended Audience
- Development team
- QA engineers
- Product managers
- Project stakeholders

#### 1.3 Definitions
- **Organization**: A tenant that groups users, projects, and documents
- **Project**: A container for requirements and specifications
- **Requirement**: A single, typed, and traceable specification element
- **Document**: A markdown-based specification artifact (SRS, user stories, etc.)

### 2. System Architecture

#### 2.1 Technology Stack
- **Frontend**: Next.js 16 (React 19), TypeScript 5, Tailwind CSS v4
- **Backend**: Next.js API routes (serverless)
- **Database**: PostgreSQL via Prisma 6 ORM
- **Auth**: Custom JWT with jose library
- **AI**: Web Speech API (voice), LLM API (chat)

#### 2.2 High-Level Architecture
\`\`\`
[Browser] → [Next.js Edge/CDN] → [Next.js API Routes] → [Prisma ORM] → [PostgreSQL]
                                                ↕
                                         [3rd Party APIs]
                                    (Google OAuth, LLM, Email)
\`\`\`

### 3. Functional Requirements

#### FR-1: Authentication
Users shall register, log in, and manage their sessions securely.

#### FR-2: Organization Management
Users shall belong to an organization with team-based access control.

#### FR-3: Project Management
Users shall create, update, delete, and view projects with status and priority.

#### FR-4: Requirements Management
Users shall create hierarchical requirements with type, status, priority, and traceability.

#### FR-5: AI Chat
Users shall query project requirements via a natural language chat interface.

#### FR-6: Voice Meetings
Users shall conduct real-time voice meetings with transcription and AI summaries.

#### FR-7: Document Management
Users shall create and edit markdown-based specification documents.

#### FR-8: Dashboard
Users shall view project analytics, activity feed, and progress metrics.

### 4. Data Model
Refer to Database Design document for complete schema.

### 5. Interface Design

#### 5.1 User Interface
- Responsive web design (mobile: 320px+)
- Dark/light mode support
- Minimal, content-focused layout
- Consistent design system (shadcn/ui)

#### 5.2 API Interface
- RESTful JSON API
- JWT bearer token authentication
- Pagination, filtering, sorting on list endpoints
- Consistent error response format`,
  },
  {
    title: 'Functional Requirements',
    type: 'functional-requirements',
    content: `# Functional Requirements

## FR-1: Authentication & Authorization

### FR-1.1 Email/Password Registration
- User shall register with name, email, and password
- Password must be 8+ characters with at least one letter and one number
- Email verification via reset mechanism
- Duplicate email shall return conflict error

### FR-1.2 Email/Password Login
- User shall log in with email and password
- Invalid credentials shall return 401
- Rate limiting: max 5 attempts per 15 minutes

### FR-1.3 Google OAuth Login
- User shall log in via Google Identity Services
- New Google users shall auto-create an account and organization
- Google profile picture shall be used as avatar

### FR-1.4 Session Management
- JWT token with 7-day expiry
- HttpOnly secure cookie for token storage
- Token refresh on page load
- Logout shall clear the session cookie

### FR-1.5 Password Reset
- User shall request password reset via email
- Reset token expires after 1 hour
- Token is single-use

### FR-1.6 Role-Based Access
- Admin: Full access to all projects and settings
- Member: Create and edit projects and requirements
- Viewer: Read-only access

## FR-2: Organization & Team

### FR-2.1 Organization Creation
- First user auto-creates an organization
- Organization has a unique slug

### FR-2.2 Team Management
- Admin can invite members via email
- Admin can change member roles
- Member can leave organization

## FR-3: Project Management

### FR-3.1 CRUD Operations
- Create project with name, description, status, priority, due date, template
- Update any project field
- Delete project with confirmation
- View project details including progress and activity

### FR-3.2 Project Templates
- System provides default templates
- Users can create custom templates
- Template pre-populates project configuration

### FR-3.3 Project Listing
- List projects with search, filter, sort, pagination
- Card view with progress bars and status badges
- Empty state for new organizations

## FR-4: Requirements Management

### FR-4.1 Requirement Types
- Functional, Non-Functional, Business, Technical, User Story, Acceptance Criteria

### FR-4.2 Requirement Status
- Draft, Review, Approved, Rejected, Implemented, Verified

### FR-4.3 Hierarchy
- Parent-child relationship for decomposition
- Epic → Feature → User Story → Acceptance Criteria

### FR-4.4 Full CRUD
- Create, read, update, delete requirements
- Rich text content with markdown support
- Priority assignment (Low, Medium, High, Critical)

## FR-5: AI Chat

### FR-5.1 Chat Sessions
- Create, rename, delete chat sessions
- List all chat sessions for the user

### FR-5.2 Messaging
- Send message, receive AI response
- Markdown rendering with code highlighting
- Suggested follow-up questions
- Typing indicator during AI response

### FR-5.3 Context Awareness
- Chat is scoped to user's organization
- Future: project-scoped chat context

## FR-6: Voice Meetings

### FR-6.1 Meeting Lifecycle
- Start, pause, resume, end meeting
- Real-time elapsed timer

### FR-6.2 Speech-to-Text
- Browser SpeechRecognition API
- Continuous listening with interim results
- Real-time transcript display

### FR-6.3 Text-to-Speech
- AI voice responses via SpeechSynthesis API
- Mute/unmute AI voice

### FR-6.4 Voice Activity Detection
- Audio amplitude visualization
- Speech detection indicator

### FR-6.5 Meeting Summary
- Generate AI summary on meeting end
- Topics, decisions, action items extraction
- Summary statistics (duration, messages, words)

## FR-7: Document Management

### FR-7.1 Specification Documents
- Pre-defined document types matching standard SDLC artifacts
- Markdown content with database persistence
- Auto-save on edit

## FR-8: Dashboard

### FR-8.1 Analytics
- Active projects count
- Open requirements count
- Team members count
- Completion rate with trend indicator

### FR-8.2 Activity Feed
- Chronological activity timeline
- User, action, entity information
- Time-relative display ("2 hours ago")`,
  },
  {
    title: 'Non-Functional Requirements',
    type: 'non-functional-requirements',
    content: `# Non-Functional Requirements

## NFR-1: Performance

### NFR-1.1 Page Load Time
- Initial page load shall be under 2 seconds on broadband
- Subsequent navigations shall be under 500ms
- Time to Interactive (TTI) shall be under 3 seconds

### NFR-1.2 API Response Time
- 95% of API requests shall respond within 200ms
- 99% within 500ms
- Bulk operations may take up to 2 seconds

### NFR-1.3 Concurrency
- System shall support 100 concurrent users per organization
- 1,000 concurrent users globally
- Voice meetings: 50 simultaneous meetings

## NFR-2: Scalability

### NFR-2.1 Horizontal Scaling
- Application shall scale horizontally via Next.js serverless deployment
- Database read replicas for reporting queries
- Stateless API design for easy replication

### NFR-2.2 Data Growth
- Handle 10,000+ requirements per project
- Handle 1,000+ projects per organization
- Handle 1M+ activity log entries with pagination

## NFR-3: Security

### NFR-3.1 Authentication
- Passwords hashed with bcryptjs (12 salt rounds)
- JWT tokens signed with HS256
- Tokens stored in httpOnly cookies
- No plaintext secrets in logs or responses

### NFR-3.2 Authorization
- All API routes enforce organization-scoped access
- Role checks on sensitive operations
- No data leakage between organizations

### NFR-3.3 Data Protection
- HTTPS everywhere
- SQL injection prevention via Prisma parameterized queries
- XSS prevention via React automatic escaping
- CSRF protection via SameSite cookies

## NFR-4: Reliability

### NFR-4.1 Uptime
- 99.9% uptime during business hours
- 99.5% uptime overall

### NFR-4.2 Error Handling
- All API errors return consistent JSON shape
- Graceful degradation on 3rd-party API failures
- User-friendly error messages with actionable guidance

## NFR-5: Usability

### NFR-5.1 Accessibility
- WCAG 2.1 AA compliance (target)
- Keyboard navigable
- Screen reader compatible
- Sufficient color contrast in both themes

### NFR-5.2 Responsive Design
- Desktop: 1280px+
- Tablet: 768px - 1279px
- Mobile: 320px - 767px
- Touch-friendly interactive elements

### NFR-5.3 Onboarding
- First-time user sees guided setup
- Empty states with clear call-to-action
- Tooltips on complex features

## NFR-6: Maintainability

### NFR-6.1 Code Quality
- TypeScript strict mode
- ESLint with React Hooks and purity rules
- Prettier for consistent formatting
- Husky pre-commit hooks

### NFR-6.2 Documentation
- Inline JSDoc for all exported functions
- README with setup and contribution guide
- API documentation (OpenAPI spec — future)

## NFR-7: Browser Support

| Browser | Minimum Version |
|---------|----------------|
| Chrome  | 90+            |
| Firefox | 90+            |
| Safari  | 15+            |
| Edge    | 90+            |

Voice features require Chrome/Edge (Web Speech API support).

## NFR-8: Internationalization
- English only (MVP)
- UI text isolated for future i18n
- Date/time formatting via locale-aware APIs`,
  },
  {
    title: 'User Stories',
    type: 'user-stories',
    content: `# User Stories

## Authentication & Onboarding

### US-1: Account Registration
> As a new user, I want to sign up with my email and password so that I can access the platform.

### US-2: Google Login
> As a user, I want to log in with my Google account so that I don't need to remember another password.

### US-3: Password Reset
> As a user who forgot my password, I want to reset it via email so that I can regain access to my account.

### US-4: First-Time Setup
> As a new user, I want to see a guided setup so that I can quickly create my first project.

## Dashboard

### US-5: View Dashboard
> As a team member, I want to see an overview of my projects and recent activity so that I can stay informed at a glance.

### US-6: Track Progress
> As a project manager, I want to see completion metrics and trends so that I can report on project health.

## Project Management

### US-7: Create Project
> As a product manager, I want to create a project from a template so that I can standardize my workflow.

### US-8: Update Project
> As a team member, I want to update project status and priority so that the team stays aligned on current focus.

### US-9: Delete Project
> As an admin, I want to archive or delete completed projects so that my workspace stays organized.

### US-10: Search Projects
> As a user, I want to search and filter projects so that I can quickly find what I need.

## Requirements

### US-11: Create Requirement
> As a business analyst, I want to create typed requirements with priority so that the team understands what to build and why.

### US-12: Hierarchical Decomposition
> As a product manager, I want to break epics into features and user stories so that complex requirements are manageable.

### US-13: Requirement Review
> As a team member, I want to change requirement status through a review workflow so that changes are properly vetted.

## AI Chat

### US-14: Ask Questions
> As a stakeholder, I want to ask natural language questions about requirements so that I can quickly understand project details.

### US-15: Get Suggestions
> As a product manager, I want the AI to suggest requirements and acceptance criteria so that I can move faster.

## Voice Meetings

### US-16: Start Meeting
> As a product manager, I want to start a voice meeting with automatic transcription so that I can capture discussions in real time.

### US-17: Review Transcript
> As a team member, I want to see the meeting transcript so that I can review what was discussed.

### US-18: Generate Summary
> As a project manager, I want to generate an AI summary of the meeting so that I can share key decisions with absent team members.

## Documents

### US-19: Edit Specification
> As a business analyst, I want to edit SRS and other specifications in markdown so that I can maintain living documentation.

### US-20: Auto-Save
> As a user, I want my document edits to be auto-saved so that I don't lose work.

## Team

### US-21: Invite Members
> As an admin, I want to invite team members via email so that we can collaborate on projects.

### US-22: Manage Roles
> As an admin, I want to assign roles to team members so that access is properly controlled.`,
  },
  {
    title: 'Acceptance Criteria',
    type: 'acceptance-criteria',
    content: `# Acceptance Criteria

## AC-1: Email Registration
- [x] Registration form validates email format
- [x] Password meets complexity requirements (8+ chars, letter + number)
- [x] Duplicate email shows "Email already registered" error
- [x] Successful registration creates user + organization
- [x] User is redirected to dashboard after registration
- [x] JWT cookie is set after registration

## AC-2: Login
- [x] Invalid email shows "Invalid credentials" error
- [x] Invalid password shows "Invalid credentials" error (same message)
- [x] Successful login redirects to dashboard
- [x] Redirect to originally requested page after login
- [x] Rate limiting triggers after 5 failed attempts

## AC-3: Google OAuth
- [x] Google sign-in button opens Google consent screen
- [x] Successful auth creates account if new user
- [x] Existing Google user is logged in directly
- [x] Google profile picture is displayed as avatar

## AC-4: Project CRUD
- [x] Create form validates required name field
- [x] Created project appears immediately in list
- [x] Edit form pre-populates existing values
- [x] Delete shows confirmation dialog
- [x] Deleted project is removed from list immediately
- [x] Search filters projects by name in real-time
- [x] Status and priority filters work independently
- [x] Pagination shows correct page count

## AC-5: Requirements Hierarchy
- [x] Requirement can have a parent requirement
- [x] Parent shows child count
- [x] Deleting parent warns about children
- [x] Status changes cascade optionally

## AC-6: AI Chat
- [x] Messages appear immediately in chat
- [x] AI responds within 5 seconds
- [x] Markdown is rendered correctly
- [x] Code blocks have syntax highlighting
- [x] Suggested questions appear after AI response
- [x] Chat history persists across page reloads

## AC-7: Voice Meetings
- [x] Microphone permission is requested
- [x] Transcription appears in real-time
- [x] Voice wave animates with audio amplitude
- [x] Pause stops transcription without ending meeting
- [x] End meeting shows completion state
- [x] Summary is generated and displayed
- [x] Timer accurately reflects meeting duration

## AC-8: Document Editor
- [x] Document content loads when navigating to editor
- [x] Markdown is rendered as preview
- [x] Edit mode allows free-form text editing
- [x] Auto-save triggers within 3 seconds of last change
- [x] Save indicator shows "Saving..." / "Saved"
- [x] Document list shows all available types

## AC-9: Role-Based Access
- [x] Viewers cannot edit projects or requirements
- [x] Members can create and edit content
- [x] Admins can manage team and settings
- [x] Unauthorized actions show "Access denied" message

## AC-10: Responsive Design
- [x] Dashboard renders correctly on 1440px desktop
- [x] Sidebar collapses on tablet (768px)
- [x] Content stacks vertically on mobile (375px)
- [x] All interactive elements are touch-friendly`,
  },
  {
    title: 'Use Cases',
    type: 'use-cases',
    content: `# Use Cases

## UC-1: Onboard New Organization
**Actor**: First user (becomes Admin)

**Flow**:
1. User registers with email/password or Google
2. System creates User record with ADMIN role
3. System creates Organization with slug from email
4. System redirects to welcome screen
5. System shows empty dashboard with "Create your first project" prompt

**Exceptions**:
- Email already exists → show error, suggest login

---

## UC-2: Manage Project Requirements
**Actor**: Product Manager (Admin/Member)
**Precondition**: User is logged in, project exists

**Flow**:
1. User navigates to Project detail page
2. User clicks "Add Requirement"
3. User fills title, type (Functional/Non-Functional/User Story/etc.), priority, parent (optional)
4. User clicks Save
5. System creates requirement, adds to hierarchy, logs activity
6. Requirement appears in the project's requirement tree

**Alternate Flow — Bulk Import**:
1. User pastes structured text
2. AI parses and creates multiple requirements

---

## UC-3: Conduct Voice Meeting
**Actor**: Any team member
**Precondition**: User is on meeting page with working microphone

**Flow**:
1. User clicks "Start Meeting"
2. System requests microphone permission
3. System begins speech recognition and audio visualization
4. As user speaks, transcribed text appears in real-time
5. User says "Generate summary" or clicks End
6. System stops recording, saves transcript
7. User clicks "Generate Summary"
8. System analyzes transcript, extracts topics and action items
9. Summary is displayed below conversation

**Exceptions**:
- Microphone denied → show error with instructions
- Browser unsupported → show fallback notice

---

## UC-4: AI-Assisted Requirements Analysis
**Actor**: Business Analyst
**Precondition**: Project has requirements, user is on AI Chat page

**Flow**:
1. User types a question about project requirements
2. System stores user message in DB
3. System forwards to AI (LLM)
4. AI response is rendered with markdown
5. System generates 3 suggested follow-up questions
6. User can click a suggestion to continue the conversation

**Example Queries**:
- "List all high-priority functional requirements"
- "Find conflicting requirements in this project"
- "Generate acceptance criteria for user story US-101"

---

## UC-5: Edit Specification Document
**Actor**: Business Analyst
**Precondition**: Document type exists for the organization

**Flow**:
1. User navigates to Documents page
2. User selects a document type (e.g., "SRS")
3. System loads existing content or empty template
4. System renders markdown preview
5. User clicks "Edit" to enter edit mode
6. User modifies content in textarea
7. Auto-save triggers after 3 seconds of inactivity
8. User can toggle between edit and preview modes

---

## UC-6: Team Collaboration
**Actor**: Admin
**Precondition**: User is Admin of organization

**Flow**:
1. Admin navigates to Team page
2. Admin clicks "Invite Member"
3. Admin enters email and selects role
4. System sends invitation email (or shows invitation link)
5. Invited user registers and joins organization
6. Admin can change roles or remove members

---

## UC-7: Generate Project Reports
**Actor**: Project Manager
**Precondition**: Project has requirements and activity

**Flow**:
1. User views project detail
2. User sees activity timeline
3. User views progress chart
4. User can toggle between different metrics
5. (Future) User can export report as PDF`,
  },
  {
    title: 'Database Design',
    type: 'database-design',
    content: `# Database Design

## Entity-Relationship Overview

\`\`\`
Organization (1) ── (N) User
Organization (1) ── (N) Project
Organization (1) ── (N) Template
Organization (1) ── (N) Document

User (1) ── (N) Project (as owner)
User (N) ── (N) Project (as member)
User (1) ── (N) Chat
User (1) ── (N) Meeting
User (1) ── (N) Activity
User (1) ── (N) Comment

Project (1) ── (N) Requirement
Project (1) ── (N) Activity
Project (1) ── (1) Template (optional)

Requirement (1) ── (N) Comment
Requirement (1) ── (N) Requirement (parent-child)

Chat (1) ── (N) Message

Meeting (1) ── (N) MeetingMessage
\`\`\`

## Tables Summary

| Table | Purpose | Key Fields |
|-------|---------|------------|
| Organization | Multi-tenant root | id, name, slug |
| User | All users across orgs | id, email, passwordHash, role, googleId |
| Project | Work container | id, name, status, priority, progress |
| Requirement | Individual requirement | id, title, type, status, parentId |
| Template | Project blueprint | id, name, defaultStatus, category |
| Chat | AI chat session | id, title, userId |
| Message | Chat message | id, role, content, chatId |
| Meeting | Voice meeting record | id, title, status, duration |
| MeetingMessage | Meeting transcript | id, role, content, meetingId |
| Document | Specification artifact | id, title, type, content |
| Activity | Audit trail | id, action, entity, userId |
| Comment | Requirement discussion | id, content, requirementId |

## Indexing Strategy
- Organization ID on all child tables
- Email unique index on User
- Slug unique index on Organization
- Type + OrganizationId composite unique on Document
- CreatedAt descending on Activity for timeline queries
- ChatId on Message for session lookups`,
  },
  {
    title: 'SQL Schema',
    type: 'sql',
    content:
      '```sql\n-- ReqPilot AI Database Schema (PostgreSQL)\n-- Generated from Prisma ORM\n\n-- Enums\nCREATE TYPE "UserRole" AS ENUM (\'ADMIN\', \'MEMBER\', \'VIEWER\');\nCREATE TYPE "ProjectStatus" AS ENUM (\'ACTIVE\', \'DRAFT\', \'COMPLETED\', \'ARCHIVED\');\nCREATE TYPE "Priority" AS ENUM (\'LOW\', \'MEDIUM\', \'HIGH\', \'CRITICAL\');\nCREATE TYPE "RequirementType" AS ENUM (\'FUNCTIONAL\', \'NON_FUNCTIONAL\', \'BUSINESS\', \'TECHNICAL\', \'USER_STORY\', \'ACCEPTANCE_CRITERIA\');\nCREATE TYPE "RequirementStatus" AS ENUM (\'DRAFT\', \'REVIEW\', \'APPROVED\', \'REJECTED\', \'IMPLEMENTED\', \'VERIFIED\');\nCREATE TYPE "MeetingStatus" AS ENUM (\'ACTIVE\', \'PAUSED\', \'COMPLETED\');\n\n-- Core Tables\nCREATE TABLE "Organization" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    name TEXT NOT NULL,\n    slug TEXT NOT NULL UNIQUE,\n    logo TEXT,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "User" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    email TEXT NOT NULL UNIQUE,\n    name TEXT,\n    "avatarUrl" TEXT,\n    "passwordHash" TEXT,\n    "googleId" TEXT UNIQUE,\n    role "UserRole" NOT NULL DEFAULT \'MEMBER\',\n    "resetToken" TEXT,\n    "resetTokenExp" TIMESTAMPTZ,\n    "organizationId" TEXT REFERENCES "Organization"(id) ON DELETE CASCADE,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "Project" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    name TEXT NOT NULL,\n    description TEXT,\n    status "ProjectStatus" NOT NULL DEFAULT \'ACTIVE\',\n    priority "Priority" NOT NULL DEFAULT \'MEDIUM\',\n    progress INTEGER NOT NULL DEFAULT 0,\n    "dueDate" TIMESTAMPTZ,\n    "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,\n    "ownerId" TEXT NOT NULL REFERENCES "User"(id),\n    "templateId" TEXT REFERENCES "Template"(id) ON DELETE SET NULL,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "Requirement" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    title TEXT NOT NULL,\n    description TEXT,\n    type "RequirementType" NOT NULL,\n    status "RequirementStatus" NOT NULL DEFAULT \'DRAFT\',\n    priority "Priority" NOT NULL DEFAULT \'MEDIUM\',\n    "projectId" TEXT NOT NULL REFERENCES "Project"(id) ON DELETE CASCADE,\n    "parentId" TEXT REFERENCES "Requirement"(id),\n    "createdById" TEXT NOT NULL REFERENCES "User"(id),\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "Template" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    name TEXT NOT NULL,\n    description TEXT,\n    icon TEXT,\n    "defaultStatus" "ProjectStatus" NOT NULL DEFAULT \'ACTIVE\',\n    "defaultPriority" "Priority" NOT NULL DEFAULT \'MEDIUM\',\n    category TEXT,\n    "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,\n    "createdById" TEXT NOT NULL REFERENCES "User"(id),\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "Chat" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    title TEXT NOT NULL,\n    "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "Message" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    role TEXT NOT NULL,\n    content TEXT NOT NULL,\n    "chatId" TEXT NOT NULL REFERENCES "Chat"(id) ON DELETE CASCADE,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\nCREATE TABLE "Meeting" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    title TEXT NOT NULL,\n    status "MeetingStatus" NOT NULL DEFAULT \'ACTIVE\',\n    summary TEXT,\n    duration INTEGER NOT NULL DEFAULT 0,\n    "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "MeetingMessage" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    role TEXT NOT NULL,\n    content TEXT NOT NULL,\n    "meetingId" TEXT NOT NULL REFERENCES "Meeting"(id) ON DELETE CASCADE,\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\nCREATE TABLE "Document" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    title TEXT NOT NULL,\n    type TEXT NOT NULL,\n    content TEXT NOT NULL,\n    "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,\n    "createdById" TEXT NOT NULL REFERENCES "User"(id),\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL,\n    UNIQUE(type, "organizationId")\n);\n\nCREATE TABLE "Comment" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    content TEXT NOT NULL,\n    "requirementId" TEXT REFERENCES "Requirement"(id) ON DELETE CASCADE,\n    "authorId" TEXT NOT NULL REFERENCES "User"(id),\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    "updatedAt" TIMESTAMPTZ NOT NULL\n);\n\nCREATE TABLE "Activity" (\n    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,\n    action TEXT NOT NULL,\n    entity TEXT NOT NULL,\n    "entityId" TEXT,\n    metadata JSONB,\n    "projectId" TEXT REFERENCES "Project"(id) ON DELETE CASCADE,\n    "userId" TEXT NOT NULL REFERENCES "User"(id),\n    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\n-- Indexes\nCREATE INDEX "idx_user_email" ON "User"("email");\nCREATE INDEX "idx_project_org" ON "Project"("organizationId");\nCREATE INDEX "idx_requirement_project" ON "Requirement"("projectId");\nCREATE INDEX "idx_activity_project" ON "Activity"("projectId");\nCREATE INDEX "idx_activity_created" ON "Activity"("createdAt" DESC);\nCREATE INDEX "idx_chat_user" ON "Chat"("userId");\nCREATE INDEX "idx_message_chat" ON "Message"("chatId");\nCREATE INDEX "idx_document_org" ON "Document"("organizationId");\n```',
  },
  {
    title: 'REST API Design',
    type: 'rest-api',
    content: `# REST API Design

## Base URL
\`\`\`
https://app.reqpilot.ai/api
\`\`\`

## Authentication
All endpoints except auth routes require a valid JWT session cookie (httpOnly).

\`\`\`
Cookie: session=<jwt_token>
\`\`\`

## Response Format

### Success
\`\`\`json
{
  "success": true,
  "data": { ... },
  "total": 42,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
\`\`\`

### Error
\`\`\`json
{
  "success": false,
  "error": "Human-readable error message"
}
\`\`\`

## Endpoints

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/signup | Register new user |
| POST | /auth/login | Log in with email/password |
| POST | /auth/logout | Clear session |
| POST | /auth/google | Google OAuth login |
| GET | /auth/me | Get current user |
| PATCH | /auth/profile | Update profile |
| POST | /auth/forgot-password | Request password reset |
| POST | /auth/reset-password | Reset password with token |

### Projects

| Method | Path | Description |
|--------|------|-------------|
| GET | /projects | List (search, filter, sort, paginate) |
| POST | /projects | Create |
| GET | /projects/:id | Get by ID |
| PATCH | /projects/:id | Update |
| DELETE | /projects/:id | Delete |
| GET | /projects/:id/history | Activity history |

**Query Parameters** (GET /projects):
- \`page\` (number, default 1)
- \`limit\` (number, default 10)
- \`search\` (string)
- \`status\` (ACTIVE|DRAFT|COMPLETED|ARCHIVED)
- \`priority\` (LOW|MEDIUM|HIGH|CRITICAL)
- \`sort\` (name|createdAt|updatedAt|status|priority)
- \`order\` (asc|desc)

### Requirements

| Method | Path | Description |
|--------|------|-------------|
| GET | /projects/:id/requirements | List for project |
| POST | /projects/:id/requirements | Create |
| GET | /requirements/:id | Get by ID |
| PATCH | /requirements/:id | Update |
| DELETE | /requirements/:id | Delete |

### AI Chat

| Method | Path | Description |
|--------|------|-------------|
| GET | /chats | List user's chats |
| POST | /chats | Create new chat |
| GET | /chats/:id | Get chat |
| PATCH | /chats/:id | Update title |
| DELETE | /chats/:id | Delete chat |
| GET | /chats/:id/messages | List messages |
| POST | /chats/:id/messages | Send message (gets AI reply) |

### Voice Meetings

| Method | Path | Description |
|--------|------|-------------|
| GET | /meetings | List user's meetings |
| POST | /meetings | Create meeting |
| GET | /meetings/:id | Get meeting |
| PATCH | /meetings/:id | Update status/duration |
| DELETE | /meetings/:id | Delete meeting |
| GET | /meetings/:id/messages | List transcript |
| POST | /meetings/:id/messages | Add transcript entry |
| POST | /meetings/:id/summary | Generate AI summary |

### Documents

| Method | Path | Description |
|--------|------|-------------|
| GET | /documents | List (optional ?type= filter) |
| POST | /documents | Upsert document |
| GET | /documents/:id | Get document content |
| PATCH | /documents/:id | Update document |

### Templates

| Method | Path | Description |
|--------|------|-------------|
| GET | /templates | List available templates |
| POST | /templates | Create template |

## Status Codes
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized (no session)
- 403: Forbidden (wrong role)
- 404: Not Found
- 429: Rate Limited
- 500: Internal Server Error`,
  },
  {
    title: 'Folder Structure',
    type: 'folder-structure',
    content: `# Project Folder Structure

\`\`\`
reqpilot-ai/
├── .env                          # Environment variables
├── .eslintrc.json                # ESLint flat config
├── .husky/                       # Git hooks
│   └── pre-commit
├── .prettierrc                   # Prettier config
├── .vscode/
│   └── settings.json
├── AGENTS.md                     # Agent guidance
├── components.json               # shadcn/ui config
├── next.config.ts                # Next.js configuration
├── package.json
├── postcss.config.mjs
├── prisma/
│   └── schema.prisma             # Database schema (10 models + 8 enums)
├── public/
│   ├── fonts/
│   └── images/
├── src/
│   ├── app/
│   │   ├── (auth)/               # Auth route group
│   │   │   ├── forgot-password/
│   │   │   ├── login/
│   │   │   ├── reset-password/
│   │   │   └── signup/
│   │   ├── (dashboard)/          # Protected route group
│   │   │   ├── ai-chat/
│   │   │   ├── dashboard/
│   │   │   ├── documents/
│   │   │   │   └── [id]/
│   │   │   ├── meetings/
│   │   │   │   └── [id]/
│   │   │   ├── profile/
│   │   │   ├── projects/
│   │   │   │   └── [id]/
│   │   │   └── layout.tsx        # Dashboard layout (Sidebar + TopNavbar)
│   │   ├── api/                  # API routes
│   │   │   ├── auth/             # (login, signup, me, profile, etc.)
│   │   │   ├── chats/
│   │   │   │   └── [id]/
│   │   │   ├── documents/
│   │   │   │   ├── [id]/
│   │   │   │   └── seed/
│   │   │   ├── meetings/
│   │   │   │   └── [id]/
│   │   │   ├── projects/
│   │   │   │   └── [id]/
│   │   │   └── templates/
│   │   ├── favicon.ico
│   │   ├── globals.css           # Tailwind v4 + CSS variables + highlight.js
│   │   └── page.tsx              # Landing page
│   ├── components/               # Shared UI components
│   │   ├── auth/                 # ProtectedRoute, RequireRole
│   │   └── ui/                   # shadcn/ui primitives
│   │       ├── avatar.tsx
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── scroll-area.tsx
│   │       └── tooltip.tsx
│   ├── context/
│   │   └── AuthContext.tsx       # Auth provider + hooks
│   ├── features/                 # Feature modules
│   │   ├── ai-chat/
│   │   │   └── components/       # ChatSidebar, ChatMessage, etc.
│   │   ├── dashboard/
│   │   │   └── components/       # Sidebar, TopNavbar, AnalyticsCards, etc.
│   │   ├── documents/
│   │   │   └── components/       # MarkdownEditor
│   │   ├── landing/
│   │   │   └── components/       # AnimatedBackground, etc.
│   │   ├── meetings/
│   │   │   ├── components/       # VoiceWave, MeetingControls, etc.
│   │   │   └── hooks/            # useVoiceMeeting
│   │   └── projects/
│   │       └── components/       # ProjectCard, ProjectForm, etc.
│   ├── hooks/
│   │   └── use-auth.ts           # Auth hook wrapper
│   ├── lib/                      # Core utilities
│   │   ├── auth/                 # jwt.ts, password.ts, session.ts, errors.ts
│   │   ├── constants.ts
│   │   ├── prisma.ts             # PrismaClient singleton
│   │   └── utils.ts              # cn() utility
│   └── proxy.ts                  # Next.js proxy (formerly middleware)
├── tailwind.config.ts
└── tsconfig.json
\`\`\`

## Conventions
- \`src/app\`: Next.js App Router pages and API routes
- \`src/features\`: Feature-based modules with components, hooks, and utils
- \`src/components\`: Shared components (auth guards, UI primitives)
- \`src/lib\`: Business logic, utilities, auth, constants
- \`src/context\`: React context providers
- \`prisma/\`: Database schema and migrations`,
  },
  {
    title: 'Sprint Planning',
    type: 'sprint-planning',
    content: `# Sprint Planning

## Sprint 0 — Foundation (2 weeks)
- Project scaffolding (Next.js, Tailwind, shadcn/ui)
- Prisma schema setup + PostgreSQL connection
- Authentication system (JWT, login, signup, Google OAuth)
- Organization and user models
- Landing page
- ESLint + Prettier + Husky setup
- **Velocity target**: 15 story points
- **Team**: 2 developers

## Sprint 1 — Dashboard & Projects (2 weeks)
- Dashboard layout (Sidebar, TopNavbar)
- Analytics cards with animated counters
- Activity feed component
- Project CRUD with API routes
- Project list page with search/filter/pagination
- Project detail page with progress and history
- **Velocity target**: 20 story points

## Sprint 2 — Requirements & Templates (2 weeks)
- Requirement CRUD with API routes
- Requirement hierarchy (parent-child)
- Template model and API
- Project templates gallery
- Requirement list and detail pages
- Requirement status workflow
- **Velocity target**: 20 story points

## Sprint 3 — AI Chat (2 weeks)
- Chat and Message models
- Chat CRUD API routes
- Chat sidebar with conversation list
- Chat message component with markdown rendering
- Chat input with typing indicator
- Suggested questions
- Welcome screen with starter prompts
- **Velocity target**: 18 story points

## Sprint 4 — Voice Meetings (2 weeks)
- Meeting and MeetingMessage models
- Meeting CRUD API routes
- useVoiceMeeting hook (STT, TTS, VAD)
- VoiceWave component
- Meeting controls (start, pause, end)
- Real-time conversation display
- Meeting summary generation
- Meetings list and live meeting pages
- **Velocity target**: 18 story points

## Sprint 5 — Documents & Specs (2 weeks)
- Document model and API routes
- Editable markdown editor with preview
- Document types for SDLC artifacts
- Auto-save functionality
- Document list page
- Seed all document specs with content
- **Velocity target**: 15 story points

## Sprint 6 — Team & Settings (2 weeks)
- Team management (invite, roles)
- Organization settings
- Profile settings
- Notification preferences
- **Velocity target**: 13 story points

## Sprint 7 — Polish & QA (2 weeks)
- Responsive design audit
- Accessibility improvements
- Error boundary implementation
- Loading states and skeletons
- Performance optimization
- Cross-browser testing
- Bug fixes
- **Velocity target**: 10 story points`,
  },
  {
    title: 'Timeline',
    type: 'timeline',
    content: `# Project Timeline

## Phase 1: MVP (14 weeks)

\`\`\`
Week 1-2:   Sprint 0 — Foundation
            └── Scaffolding, Prisma, Auth, Landing page

Week 3-4:   Sprint 1 — Dashboard & Projects
            └── Layout, Analytics, Projects CRUD

Week 5-6:   Sprint 2 — Requirements & Templates
            └── Requirement CRUD, Hierarchy, Templates

Week 7-8:   Sprint 3 — AI Chat
            └── Chat sessions, Messages, Markdown rendering

Week 9-10:  Sprint 4 — Voice Meetings
            └── STT/TTS, Voice wave, Meeting controls

Week 11-12: Sprint 5 — Documents & Specs
            └── Markdown editor, Spec documents, Auto-save

Week 13-14: Sprint 6-7 — Team, Settings, Polish
            └── Team management, QA, Bug fixes
\`\`\`

## Phase 2: Intelligence (Weeks 15-18)
- LLM API integration (OpenAI/Anthropic)
- AI-powered requirement generation
- Smart conflict detection
- Sentiment analysis

## Phase 3: Scale (Weeks 19-24)
- SAML/SSO authentication
- Audit logging
- Role customization
- Jira/Linear integration
- Webhook API

## Milestones

| Date (Week) | Milestone |
|-------------|-----------|
| Week 2 | Auth + landing page live |
| Week 4 | Dashboard + projects operational |
| Week 8 | AI Chat beta |
| Week 10 | Voice meeting MVP |
| Week 14 | Public beta launch |
| Week 18 | LLM integration complete |
| Week 24 | Scale features ready |

## Resource Allocation
- **Phase 1**: 2 developers, 1 designer (part-time), 1 PM
- **Phase 2**: 2 developers, 1 ML engineer (contract)
- **Phase 3**: 3 developers, 1 DevOps, 1 PM`,
  },
  {
    title: 'Cost Estimation',
    type: 'cost-estimation',
    content: `# Cost Estimation

## Development Costs

| Role | Rate | Hours | Total |
|------|------|-------|-------|
| Senior Full-Stack Developer | $120/hr | 840 (14 weeks × 60h) | $100,800 |
| Junior Developer | $60/hr | 560 (14 weeks × 40h) | $33,600 |
| UI/UX Designer | $80/hr | 140 (part-time) | $11,200 |
| Project Manager | $100/hr | 280 (part-time) | $28,000 |
| ML Engineer (contract) | $150/hr | 160 (Phase 2) | $24,000 |
| **Total Development** | | | **$197,600** |

## Infrastructure Costs (Monthly)

| Service | Plan | Cost |
|---------|------|------|
| Vercel Pro | Hosting + Edge functions | $20/mo |
| PostgreSQL (Supabase) | Pro — 8GB RAM, 50GB storage | $25/mo |
| OpenAI API | Chat + Embeddings | $50-200/mo (variable) |
| Google Speech API | STT alternative (fallback) | $0-50/mo |
| SendGrid | Email (2,000/mo free) | $0/mo |
| Sentry | Error tracking | $0/mo (free tier) |
| GitHub | Source control | $0/mo (free team) |
| **Total Monthly** | | **$95-295/mo** |

## Year 1 Total Cost
- Development: $197,600
- Infrastructure (12 months): $1,140-3,540
- Domain + SSL: $50
- **Total Year 1: ~$200,000**

## Feature Summary

### Core Features
- Requirements management with hierarchical decomposition
- AI Chat for requirements Q&A
- Voice meetings with real-time transcription

### AI-Powered Features
- LLM integration for AI chat responses
- AI-powered requirement suggestion and conflict detection
- Automated user story generation from natural language
- Smart requirement prioritization based on effort/impact
- Sentiment analysis on stakeholder feedback

### Integration Features
- Export to Jira, Linear, GitHub
- Download as PDF, Markdown, JSON
- Share via public or private links
- REST API for custom integrations
- Webhook support for CI/CD pipelines`,
  },
  {
    title: 'Risk Analysis',
    type: 'risk-analysis',
    content: `# Risk Analysis

## Risk Matrix

| # | Risk | Probability | Impact | Mitigation |
|---|------|-------------|--------|------------|
| R1 | Browser SpeechRecognition API unsupported | Medium | High | Detect at startup, show clear fallback UI, provide manual text input alternative |
| R2 | LLM API cost overruns | Medium | Medium | Implement rate limiting, caching, token budgeting per user tier |
| R3 | Low user adoption | Medium | High | Focus on onboarding, empty-state guidance, template-based quick start |
| R4 | Data privacy concerns | Low | High | SOC 2 compliance plan, clear privacy policy, data encryption at rest |
| R5 | Performance degradation at scale | Low | Medium | Serverless auto-scaling, database read replicas, query optimization |
| R6 | Third-party API downtime | Medium | Medium | Graceful degradation, cached fallbacks, status page |
| R7 | Security breach (auth bypass) | Low | Critical | Regular security audits, penetration testing, dependency scanning (Dependabot) |
| R8 | Scope creep | High | Medium | Strict sprint boundaries, change request process, product roadmap visibility |
| R9 | Team member turnover | Low | Medium | Code documentation, knowledge sharing sessions, pair programming |
| R10 | Competitor launches similar product | Medium | Medium | Differentiate with voice-native features, focus on AI quality, build community |

## Top 3 Critical Risks

### R7: Security Breach
- **Probability**: Low (15%)
- **Impact**: Critical
- **Actions**: 
  - Mandatory code review for auth-related changes
  - Weekly dependency updates
  - Annual penetration test

### R3: Low User Adoption
- **Probability**: Medium (40%)
- **Impact**: High
- **Actions**:
  - Month 1: Focus on onboarding flow with guided setup
  - Month 2: Collect feedback from 10 beta users
  - Month 3: Iterate based on feedback before public launch

### R1: Browser SpeechRecognition Unsupported
- **Probability**: Medium (35%)
- **Impact**: High
- **Actions**:
  - Detect support at app load
  - Show supported browser prompt
  - Provide text-only fallback for all meeting features`,
  },
  {
    title: 'Test Cases',
    type: 'test-cases',
    content: `# Test Cases

## TC-1: User Registration

**TC-1.1**: Successful registration
- Navigate to /signup
- Enter valid name, email, password
- Click Sign Up
- Expected: Redirect to dashboard, user created, session cookie set

**TC-1.2**: Duplicate email
- Enter existing email
- Expected: "Email already registered" error, stay on signup page

**TC-1.3**: Weak password
- Enter password less than 8 characters
- Expected: Validation error, password field highlighted

## TC-2: Project Management

**TC-2.1**: Create project
- Click "New Project" on projects page
- Fill name, description, select template
- Click Save
- Expected: Project created, appears in list, activity logged

**TC-2.2**: Create project without name
- Click "New Project"
- Leave name empty
- Expected: Validation error, form not submitted

**TC-2.3**: Search projects
- Type in search bar
- Expected: List filters to matching projects only

**TC-2.4**: Delete project
- Click delete on project card
- Confirm in dialog
- Expected: Project removed from list, 404 on direct navigation

## TC-3: Voice Meeting

**TC-3.1**: Start meeting
- Navigate to /meetings/new
- Click "Start Meeting"
- Expected: Microphone permission prompt, voice wave animates

**TC-3.2**: Transcript display
- Speak into microphone
- Expected: Text appears in conversation area in real-time

**TC-3.3**: Pause and resume
- Click Pause during meeting
- Expected: Voice wave stops animating, transcription pauses
- Click Resume
- Expected: Voice wave resumes, transcription continues

**TC-3.4**: Generate summary
- End meeting
- Click "Generate Summary"
- Expected: Summary card shows with stats and extracted content

**TC-3.5**: Browser not supported
- Open in Firefox
- Expected: Friendly error message with supported browser list

## TC-4: AI Chat

**TC-4.1**: Send message
- Type question in chat input
- Press Enter
- Expected: Message appears, typing indicator shows, AI responds

**TC-4.2**: Markdown rendering
- AI response contains code, tables, lists
- Expected: All elements rendered correctly with syntax highlighting

**TC-4.3**: Chat history
- Refresh page
- Expected: Previous chat messages are still visible

## TC-5: Document Editor

**TC-5.1**: Edit document
- Navigate to document
- Click "Edit"
- Modify content
- Expected: Auto-save triggers, "Saved" indicator appears

**TC-5.2**: Preview toggle
- Click "Preview"
- Expected: Rendered markdown shown
- Click "Edit"
- Expected: Raw textarea shown with existing content

## TC-6: Authentication & Security

**TC-6.1**: Access protected route without login
- Clear cookies, navigate to /dashboard
- Expected: Redirect to /login

**TC-6.2**: Role-based access
- Login as Viewer
- Navigate to delete project
- Expected: Delete button hidden or disabled

**TC-6.3**: Cross-organization data leak
- Login as Org A user
- Try to access Org B project via URL
- Expected: 404 not found (not 403, to avoid confirming existence)`,
  },
  {
    title: 'Deployment Guide',
    type: 'deployment-guide',
    content: `# Deployment Guide

## Architecture Overview

\`\`\`
┌─────────────────────────────────────────────────────┐
│                  Vercel (Frontend)                   │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ Next.js App  │  │ API Routes   │  │ Edge      │  │
│  │ (React 19)   │  │ (Serverless) │  │ Functions │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────┘  │
└─────────┼──────────────────┼─────────────────────────┘
          │                  │
          ▼                  ▼
┌─────────────────────────────────────────────────────┐
│              Neon PostgreSQL (Database)              │
│  ┌────────────────────────────────────────────────┐ │
│  │  reqpilot_ai  (10 tables, 8 enums)             │ │
│  │  Connection pooling via PgBouncer              │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
          ▲
          │
┌─────────────────────────────────────────────────────┐
│            Cloudinary (File Storage)                 │
│  ┌────────────────────────────────────────────────┐ │
│  │  Images, avatars, attachments                  │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
\`\`\`

ReqPilot AI is a **monolithic Next.js 16 application** deployed on Vercel. The API routes run as serverless functions within the same deployment. The database is hosted on **Neon PostgreSQL** with connection pooling. Static assets are served via Vercel's edge network.

---

## 1. Vercel — Frontend & API

### 1.1 Prerequisites
- [Vercel account](https://vercel.com) (free tier sufficient for MVP)
- GitHub repository connected to Vercel
- Vercel CLI (optional, for local testing):
  \`\`\`bash
  npm i -g vercel
  vercel login
  \`\`\`

### 1.2 Configuration File
A \`vercel.json\` is already included in the project root:

\`\`\`json
{
  "framework": "nextjs",
  "installCommand": "npm install",
  "buildCommand": "npx prisma generate && next build",
  "outputDirectory": ".next",
  "regions": ["iad1"]
}
\`\`\`

### 1.3 Deployment Steps
1. Push code to GitHub
2. Import repository in Vercel dashboard
3. Add environment variables (see Section 5)
4. Deploy — Vercel auto-detects Next.js

**Automatic deployment** — every push to \`main\` triggers a production deploy. Preview deployments are created for PR branches.

### 1.4 Custom Domain
1. Go to Project → Settings → Domains
2. Add your domain (e.g., \`app.reqpilot.ai\`)
3. Update DNS: point CNAME \`app\` to \`cname.vercel-dns.com\`
4. Vercel provisions SSL automatically

### 1.5 Regions
Set region to \`iad1\` (US East) or \`hkg1\` (Asia Pacific) based on your user base.

---

## 2. Neon — PostgreSQL Database

### 2.1 Setup
1. Create account at [neon.tech](https://neon.tech)
2. Create a new project (choose production tier)
3. Copy the connection string.

### 2.2 Connection Pooling
Neon provides PgBouncer-based connection pooling automatically via their pooled connection string:

\`\`\`
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/reqpilot_ai?pgbouncer=true&connect_timeout=10"
\`\`\`

### 2.3 Apply Migrations
\`\`\`bash
# Set your production DATABASE_URL temporarily
set DATABASE_URL="postgresql://..."

# Run migrations
npx prisma migrate deploy

# Generate client
npx prisma generate
\`\`\`

### 2.4 Seed Data
After migrations, run the seed:
\`\`\`bash
npx prisma db seed
\`\`\`

Or visit \`/documents\` in the app and click "Generate All Documents".

### 2.5 Branching (Neon Feature)
Neon supports database branching — create a branch for staging/development:
- Main branch: production
- Staging branch: auto-synced with PRs
- Useful for testing migrations before applying

### 2.6 Monitoring
- Enable **PgBouncer metrics** in Neon dashboard
- Set up **CPU/Connection alerts** (80% threshold)
- Monitor slow queries via Neon's query analysis

---

## 3. Cloudinary — Media Storage

### 3.1 Setup
1. Create account at [cloudinary.com](https://cloudinary.com) (free tier: 25GB storage, 25GB bandwidth)
2. Copy your **Cloud Name**, **API Key**, and **API Secret** from the dashboard.

### 3.2 Environment Variables
\`\`\`
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
\`\`\`

### 3.3 Usage in the App
Cloudinary is used for:
- **User avatars** — uploaded via Google OAuth or manual upload
- **Project images** — optional cover images
- **Requirement attachments** — file uploads

### 3.4 Upload Widget (Client-Side)
For direct browser uploads, use Cloudinary's unsigned upload preset:
1. Go to Settings → Upload → Create upload preset
2. Set to "Unsigned" for client-side uploads
3. Use the \`@cloudinary/url-gen\` SDK or the Upload Widget

---

## 4. Railway — Backend Services (Optional)

If you need a separate backend service (e.g., background jobs, WebSocket server), deploy on Railway:

### 4.1 Setup
1. Create account at [railway.app](https://railway.app)
2. Create a new project from GitHub repo
3. Railway auto-detects Next.js via Nixpacks

### 4.2 Configuration
\`railway.json\` is included in the project root:
\`\`\`json
{
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npx prisma generate && npm run build"
  },
  "deploy": {
    "startCommand": "npm run start",
    "healthcheckPath": "/api/auth/me",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 5
  }
}
\`\`\`

### 4.3 When to Use Railway vs Vercel
| Aspect | Vercel | Railway |
|--------|--------|---------|
| Serverless functions | ✓ (native) | ✓ (Docker) |
| WebSockets | Limited | Full support |
| Cron jobs | ✓ (via CRON) | ✓ (via workers) |
| Long-running processes | ❌ (10s limit) | ✓ |
| File system access | Read-only | Full |
| Compute model | Per-invocation | Per-resource |

**Recommendation**: Start with Vercel-only. Add Railway only if you need WebSockets for real-time chat or background job processing.

---

## 5. Environment Variables

### 5.1 Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| \`DATABASE_URL\` | PostgreSQL connection string | \`postgresql://user:pass@host:5432/db\` |
| \`JWT_SECRET\` | JWT signing key (32+ chars) | \`a1b2c3d4e5f6...\` |
| \`NEXT_PUBLIC_APP_URL\` | Public app URL (no trailing slash) | \`https://app.reqpilot.ai\` |

### 5.2 Optional Variables

| Variable | Description | Required For |
|----------|-------------|-------------|
| \`GOOGLE_CLIENT_ID\` | Google OAuth client ID | Google login |
| \`GOOGLE_CLIENT_SECRET\` | Google OAuth client secret | Google login |
| \`SMTP_HOST\` | SMTP server hostname | Password reset emails |
| \`SMTP_PORT\` | SMTP server port | Password reset emails |
| \`SMTP_USER\` | SMTP username | Password reset emails |
| \`SMTP_PASS\` | SMTP password | Password reset emails |
| \`SMTP_FROM\` | From email address | Password reset emails |

### 5.3 Setting on Vercel
Via Dashboard:
1. Project → Settings → Environment Variables
2. Add each variable (mark as "Production")
3. Redeploy

Via CLI:
\`\`\`bash
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
# ... repeat for each variable
vercel --prod
\`\`\`

### 5.4 Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → APIs & Services → Credentials
3. Create OAuth 2.0 Client ID (Web application)
4. Add authorized redirect URI: \`https://app.reqpilot.ai/api/auth/google/callback\`
5. Copy Client ID and Client Secret to Vercel env vars

---

## 6. Production Build

### 6.1 Build Process
\`\`\`bash
# 1. Install dependencies
npm ci

# 2. Generate Prisma client
npx prisma generate

# 3. Build Next.js
npm run build

# 4. Start production server
npm run start
\`\`\`

### 6.2 Build Optimizations
The \`next build\` command automatically:
- Compiles TypeScript to JavaScript
- Bundles with Turbopack (Next.js 16 default)
- Generates static pages at build time
- Tree-shakes unused imports
- Optimizes images and fonts
- Generates route-specific JavaScript chunks

### 6.3 Monitoring Build Output
After build, check:
\`\`\`
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Collecting page data
✓ Generating static pages
✓ Finalizing page optimization
\`\`\`

All routes should show either \`○\` (static) or \`ƒ\` (dynamic). API routes are always \`ƒ\`.

---

## 7. CORS Configuration

### 7.1 Why CORS Matters
Since Next.js API routes run on the same origin as the frontend, **no CORS configuration is needed** for the primary deployment. CORS is only relevant when:
- Calling the API from a different domain
- Using a separate backend service (Railway)
- Embedding the app in an iframe

### 7.2 API Route Headers
If you need to allow cross-origin requests, add headers to the \`next.config.ts\`:

\`\`\`typescript
// next.config.ts
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: process.env.NEXT_PUBLIC_APP_URL || '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PATCH,DELETE,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
        ],
      },
    ]
  },
}
\`\`\`

### 7.3 Preflight Requests
The \`OPTIONS\` method is handled automatically by Vercel for serverless functions. No additional configuration needed.

---

## 8. HTTPS

### 8.1 Vercel (Automatic)
Vercel provisions **SSL certificates automatically** for all deployments:
- \`*.vercel.app\` domains are auto-covered
- Custom domains get auto-provisioned Let's Encrypt certificates
- No manual HTTPS configuration needed

### 8.2 HTTP → HTTPS Redirect
Vercel automatically redirects HTTP to HTTPS with a 308 redirect. No configuration needed.

### 8.3 Security Headers
Add HSTS and other security headers in \`next.config.ts\`:

\`\`\`typescript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
}
\`\`\`

### 8.4 Cookie Security
JWT cookies are already configured with secure settings:
\`\`\`typescript
cookieStore.set('session', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 7,
  path: '/',
})
\`\`\`

The \`secure\` flag is automatically enabled in production.

---

## 9. GitHub Actions — CI/CD

### 9.1 Workflow Overview
A complete workflow is already configured at \`.github/workflows/deploy.yml\` with four jobs:

| Job | Purpose | Runs On |
|-----|---------|---------|
| \`lint-and-typecheck\` | ESLint + TypeScript type check | Every push/PR |
| \`test\` | Build with test PostgreSQL | Every push/PR |
| \`deploy-vercel\` | Deploy to Vercel production | Push to main |
| \`migrate-database\` | Run Prisma migrations | Push to main |
| \`notify\` | Check all jobs passed | After deploy + migrate |

### 9.2 Required Secrets
Add these to GitHub → Settings → Secrets and variables → Actions:

| Secret | Description |
|--------|-------------|
| \`VERCEL_TOKEN\` | Vercel account token (from Account → Settings → Tokens) |
| \`VERCEL_ORG_ID\` | Vercel org ID (from \`vercel logs\` or dashboard URL) |
| \`VERCEL_PROJECT_ID\` | Vercel project ID (from \`vercel logs\` or dashboard URL) |
| \`DATABASE_URL\` | Production Neon PostgreSQL connection string |
| \`JWT_SECRET\` | Strong random string (32+ characters) |
| \`GOOGLE_CLIENT_ID\` | Google OAuth client ID |
| \`GOOGLE_CLIENT_SECRET\` | Google OAuth client secret |
| \`NEXT_PUBLIC_APP_URL\` | Production app URL |

### 9.3 Vercel Token Setup
\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Generate token
# Go to: https://vercel.com/account/tokens
# Create a token with "Full" scope

# Get Org ID and Project ID
vercel link  # Links your local project
cat .vercel/project.json  # Shows orgId and projectId
\`\`\`

### 9.4 Local CI Testing
\`\`\`bash
# Test lint and typecheck locally
npm run lint
npx tsc --noEmit

# Test build
npm run build
\`\`\`

---

## 10. Post-Deployment Checklist

### 10.1 Immediate Checks
- [ ] Visit \`/login\` — page loads and renders correctly
- [ ] Create a test account — registration works
- [ ] Verify \`/dashboard\` loads after login
- [ ] Create a project — CRUD operations work
- [ ] Test AI Chat — messages send and receive
- [ ] Test Voice Meeting — microphone works
- [ ] Verify \`/shared/[token]\` — public docs are accessible

### 10.2 Monitoring Setup
- [ ] Enable Vercel Analytics in dashboard
- [ ] Set up [Sentry](https://sentry.io) for error tracking:
  \`\`\`bash
  npm install @sentry/nextjs
  npx @sentry/wizard -i nextjs
  \`\`\`
- [ ] Configure uptime monitoring (e.g., [Better Uptime](https://betteruptime.com))
- [ ] Set up Neon database alerts

### 10.3 Performance Optimization
- [ ] Run Lighthouse audit (target: 90+ all categories)
- [ ] Enable ISR for static pages if needed
- [ ] Configure CDN caching for static assets
- [ ] Analyze bundle size: \`npx next build --analyze\`

### 10.4 Security Hardening
- [ ] Verify HTTPS is enforced
- [ ] Confirm JWT cookie has \`secure\` flag in production
- [ ] Test rate limiting on auth endpoints
- [ ] Review Prisma query logs for N+1 issues
- [ ] Set up Dependabot for dependency updates

---

## 11. Rollback Plan

### 11.1 Vercel Rollback
1. Go to Vercel dashboard → Deployments
2. Find the last known-good deployment
3. Click "..." → "Promote to Production"
4. Rollback is instant (served from edge cache)

### 11.2 Database Rollback
Neon supports **point-in-time recovery**:
1. Go to Neon → Branches → Create branch from timestamp
2. Point \`DATABASE_URL\` to the new branch
3. Alternatively, restore from backup:
   \`\`\`bash
   # Prisma migration rollback
   npx prisma migrate resolve --rolled-back "migration_name"
   \`\`\`

### 11.3 Full Rollback Procedure
1. Revert the git commit: \`git revert HEAD\`
2. Push to main: \`git push origin main\`
3. Vercel auto-deploys the previous version
4. If DB migration was applied, run the down migration or restore from backup

---

## 12. Troubleshooting

### 12.1 Build Failures
| Symptom | Cause | Fix |
|---------|-------|-----|
| \`Cannot find module @prisma/client\` | Prisma client not generated | Add \`npx prisma generate\` to build command |
| \`TypeScript error XYZ\` | Type mismatch | Fix type errors locally, push again |
| \`Build timeout\` | Build takes >45s | Optimize build or increase limit |

### 12.2 Database Connection Issues
| Symptom | Cause | Fix |
|---------|-------|-----|
| \`Can't reach database server\` | Wrong \`DATABASE_URL\` | Verify connection string in Vercel env vars |
| \`Too many connections\` | Connection pool exhausted | Use PgBouncer pooled URL from Neon |
| \`Migration failed\` | Schema mismatch | Run \`prisma migrate deploy\` manually |

### 12.3 Authentication Issues
| Symptom | Cause | Fix |
|---------|-------|-----|
| \`Invalid token\` | Wrong \`JWT_SECRET\` | Ensure same secret across all environments |
| \`OAuth callback error\` | Wrong redirect URI | Verify Google Cloud Console configuration |
| \`Session not persisted\` | Cookie domain mismatch | Set \`NEXT_PUBLIC_APP_URL\` correctly |

---

## 13. Infrastructure Requirements

| Service | Tier | Specs |
|---------|------|-------|
| Vercel | Pro | Hosting + Edge functions |
| Neon PostgreSQL | Pro | 8GB RAM, 50GB storage |
| Cloudinary | Free | 25GB media storage |
| Sentry | Free | Error tracking |
| Better Uptime | Free | Monitoring`,
  },
  {
    title: 'Deployment Checklist',
    type: 'deployment-checklist',
    content: `# Deployment Checklist

## Pre-Deployment

### Code Quality
- [x] TypeScript compiles with zero errors
- [x] ESLint passes with zero warnings
- [x] Prettier formatting applied
- [ ] All console.log / debug statements removed
- [ ] No hardcoded secrets, API keys, or URLs

### Testing
- [ ] All acceptance criteria verified
- [ ] Manual smoke test on staging
- [ ] Cross-browser test (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsiveness verified
- [ ] Auth flow tested end-to-end

### Configuration
- [x] \`NEXT_PUBLIC_*\` variables set in Vercel dashboard
- [x] \`DATABASE_URL\` points to production PostgreSQL
- [x] \`JWT_SECRET\` is a strong random value
- [ ] SSL certificate valid (Vercel auto)
- [ ] Custom domain DNS configured
- [ ] Google OAuth client ID set for production domain

### Database
- [ ] Prisma migrations applied to production DB
- [ ] Backup taken of production DB
- [ ] Connection pool size configured
- [ ] Read replica setup (if needed)

## Deployment

### Build & Deploy
- [ ] Push to main branch (auto-deploys to Vercel)
- [ ] Verify build logs for zero errors
- [ ] Check Vercel deployment dashboard
- [ ] Run smoke tests on production URL

### Post-Deployment

#### Monitoring
- [ ] Sentry error tracking enabled
- [ ] Vercel Analytics enabled
- [ ] Uptime monitoring configured
- [ ] Set up alerts for 5xx errors

#### Performance
- [ ] Lighthouse audit (target: 90+ all categories)
- [ ] Core Web Vitals check
- [ ] API response time verification
- [ ] Database query performance check

#### Security
- [ ] HTTPS enforced
- [ ] Security headers set (CSP, HSTS, X-Frame-Options)
- [ ] Rate limiting enabled on auth endpoints
- [ ] Cookie secure flag set

#### Rollback Plan
- [ ] Previous Vercel deployment available for instant rollback
- [ ] Database backup ready for restore
- [ ] Rollback procedure documented

## Release Notes

### v1.0.0 — Initial Release
- User authentication (email + Google OAuth)
- Organization and team management
- Project CRUD with templates
- Requirements management with hierarchy
- AI Chat assistant
- Voice meetings with transcription
- Specifications editor (markdown)
- Dashboard with analytics
- Role-based access control`,
  },
]
export async function POST() {
  try {
    const session = await requireAuth()

    const results = await Promise.all(
      DOCUMENTS.map(async ({ title, type, content }) => {
        const existing = await prisma.document.findFirst({
          where: { type, organizationId: session.organizationId!, projectId: null },
        })
        if (existing) {
          return prisma.document.update({
            where: { id: existing.id },
            data: { title, content },
          })
        }
        return prisma.document.create({
          data: {
            title,
            type,
            content,
            organizationId: session.organizationId!,
            createdById: session.userId,
            projectId: null,
          },
        })
      }),
    )

    return NextResponse.json({
      success: true,
      data: { count: results.length },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
