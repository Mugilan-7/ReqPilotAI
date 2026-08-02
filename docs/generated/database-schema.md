# Database Schema

## Entity Relationship Summary
19 models with multi-tenant isolation via organizationId on all core entities. The schema supports authentication, project management, AI analysis, voice meetings, document management, and activity tracking.

## Entity: Organization
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| name | String | NOT NULL | Organization name |
| slug | String | UNIQUE, NOT NULL | URL-friendly identifier |
| createdAt | DateTime | default(now()) | Creation timestamp |
| updatedAt | DateTime | @updatedAt | Last update timestamp |

## Entity: User
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| name | String | NOT NULL | Display name |
| email | String | UNIQUE, NOT NULL | Login email |
| password | String | nullable | Hashed password (null for Google-only accounts) |
| image | String | nullable | Avatar URL |
| role | UserRole | default(MEMBER) | ADMIN, MEMBER, VIEWER |
| organizationId | String | FK → Organization.id | Tenant isolation |
| createdAt | DateTime | default(now()) | Creation timestamp |
| updatedAt | DateTime | @updatedAt | Last update timestamp |

## Entity: Project
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| name | String | NOT NULL | Project name |
| description | String | nullable | Project description |
| status | ProjectStatus | default(DRAFT) | DRAFT, ACTIVE, COMPLETED, ARCHIVED |
| organizationId | String | FK → Organization.id | Tenant isolation |
| createdAt | DateTime | default(now()) | Creation timestamp |
| updatedAt | DateTime | @updatedAt | Last update timestamp |

## Entity: RequirementAnalysis
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| projectIdea | String | NOT NULL | User's project description |
| status | AnalysisStatus | default(IN_PROGRESS) | IN_PROGRESS, COMPLETED |
| context | Json | nullable | Analyst state (coveredAreas, requirements, etc.) |
| userId | String | FK → User.id | Owner |
| projectId | String | nullable, FK → Project.id | Optional project link |
| createdAt | DateTime | default(now()) | Creation timestamp |
| updatedAt | DateTime | @updatedAt | Last update timestamp |

## Entity: Meeting
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| title | String | NOT NULL | Meeting title |
| status | MeetingStatus | default(ACTIVE) | ACTIVE, PAUSED, COMPLETED |
| summary | String | nullable | AI-generated meeting summary |
| duration | Int | default(0) | Duration in seconds |
| userId | String | FK → User.id | Owner |
| projectId | String | nullable, FK → Project.id | Optional project link |
| organizationId | String | FK → Organization.id | Tenant isolation |
| createdAt | DateTime | default(now()) | Creation timestamp |
| updatedAt | DateTime | @updatedAt | Last update timestamp |

## Entity: MeetingTranscript
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| role | String | NOT NULL | user, assistant, system |
| content | String | NOT NULL | Transcript text |
| meetingId | String | FK → Meeting.id | Parent meeting |
| createdAt | DateTime | default(now()) | Creation timestamp |

## Entity: Document
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default(cuid()) | Primary key |
| title | String | NOT NULL | Document title |
| type | String | NOT NULL | Document type identifier |
| content | String | NOT NULL | Markdown content |
| organizationId | String | FK → Organization.id | Tenant isolation |
| createdById | String | FK → User.id | Creator |
| projectId | String | nullable, FK → Project.id | Optional project link |
| createdAt | DateTime | default(now()) | Creation timestamp |
| updatedAt | DateTime | @updatedAt | Last update timestamp |

## Relationships
- Organization 1:N User
- Organization 1:N Project, Document, Meeting, Diagram
- User 1:N Project, Meeting, Document, RequirementAnalysis, Session
- Project 1:N Requirement, Document, Meeting, Diagram
- Meeting 1:N MeetingTranscript
- Document 1:N DocumentVersion, DocumentShareLink

## Indexes
| Table | Index | Columns | Type |
|-------|-------|---------|------|
| User | user_email_idx | email | UNIQUE |
| User | user_org_idx | organizationId | B-tree |
| Project | project_org_idx | organizationId | B-tree |
| Meeting | meeting_user_idx | userId | B-tree |
| Meeting | meeting_org_idx | organizationId | B-tree |
| MeetingTranscript | transcript_meeting_idx | meetingId | B-tree |
| Document | document_org_idx | organizationId | B-tree |
| RequirementAnalysis | analysis_user_idx | userId | B-tree |
| Session | session_user_idx | userId | B-tree |

## Key Design Decisions
- **CUIDs over UUIDs**: Better sortability and shorter identifiers
- **organizationId on all core models**: Enables efficient multi-tenant queries without joins
- **JSON for analyst state**: Flexible schema for evolving analyst requirements without migrations
- **Separate MeetingTranscript**: Allows efficient transcript queries without loading full meeting
- **Document versioning separate**: Enables point-in-time recovery without bloating the document table
