# Functional Requirements

## Module 1: Authentication

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-001 | User Registration | Register with email, password, and name. Validate input, hash password, create organization. | HIGH | Visitor |
| FR-002 | User Login | Authenticate with email/password, issue JWT token, set httpOnly cookie. | HIGH | User |
| FR-003 | Google OAuth Login | Authenticate via Google Identity Services, create or link account. | HIGH | User |
| FR-004 | Password Reset | Send password reset email with token, validate token, update password. | HIGH | User |
| FR-005 | Session Management | List active sessions, revoke individual sessions. | MEDIUM | User |
| FR-006 | Profile Update | Update name, email, and password from profile page. | MEDIUM | User |
| FR-007 | Logout | Clear JWT cookie, invalidate session. | HIGH | User |

## Module 2: Project Management

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-008 | Create Project | Create a new project with name, description, status, and dates. | HIGH | User |
| FR-009 | List Projects | List projects with pagination, filtering by status. | HIGH | User |
| FR-010 | View Project | View project details including stats, team, and activity history. | HIGH | User |
| FR-011 | Update Project | Update project fields, status transitions. | MEDIUM | User |
| FR-012 | Delete Project | Soft delete project with confirmation. | MEDIUM | Admin |

## Module 3: AI Business Analyst

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-013 | Start Analysis | Submit project idea text to begin AI-driven requirements analysis. | HIGH | User |
| FR-014 | Answer Question | Respond to the AI's current question to progress through coverage areas. | HIGH | User |
| FR-015 | View Session | View analysis session with message history, coverage grid, and identified requirements. | HIGH | User |
| FR-016 | List Sessions | List past analysis sessions with pagination. | MEDIUM | User |
| FR-017 | Track Coverage | Visual progress indicator across 9 requirement areas. | MEDIUM | User |

## Module 4: Voice Meetings

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-018 | Create Meeting | Create a new voice meeting with title. | HIGH | User |
| FR-019 | Start Recording | Begin speech-to-text transcription with continuous recognition. | HIGH | User |
| FR-020 | Pause/Resume | Pause and resume voice recognition and AI responses. | HIGH | User |
| FR-021 | End Meeting | Stop recording, mark meeting as completed. | HIGH | User |
| FR-022 | View Transcript | View real-time transcript with live interim updates. | HIGH | User |
| FR-023 | AI Meeting Response | AI generates conversational responses based on meeting context. | MEDIUM | User |
| FR-024 | Generate Summary | Generate meeting summary with topics, decisions, and action items. | HIGH | User |

## Module 5: Document Generation

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-025 | Generate Document | Generate any of 18 document types using AI with project context. | HIGH | User |
| FR-026 | Generate All Documents | Generate all 18 document types in sequence. | MEDIUM | User |
| FR-027 | Preview Document | Preview AI-generated document in modal before download. | MEDIUM | User |
| FR-028 | Download Markdown | Download individual document as .md file. | HIGH | User |

## Module 6: Document Management

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-029 | Create Document | Create a new document with type, title, and content. | HIGH | User |
| FR-030 | Edit Document | Edit document content with markdown editor and preview. | HIGH | User |
| FR-031 | Version History | View and restore document versions. | MEDIUM | User |
| FR-032 | Share Document | Generate shareable link with optional expiration. | MEDIUM | User |
| FR-033 | Export Document | Export to PDF, DOCX, Markdown, HTML. | HIGH | User |
| FR-034 | Export ZIP | Download all documents as ZIP archive. | MEDIUM | User |

## Module 7: System Administration

| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-035 | Rate Limiting | Apply rate limits to auth endpoints (login, signup, password reset). | HIGH | System |
| FR-036 | Email Notifications | Send welcome email on signup, password reset email. | MEDIUM | System |
| FR-037 | Multi-Tenant Isolation | Scope all data queries by organizationId. | HIGH | System |
| FR-038 | Activity Logging | Log user activities with timestamps and metadata. | MEDIUM | System |
