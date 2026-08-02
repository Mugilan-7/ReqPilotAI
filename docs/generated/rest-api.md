# REST API

## Base URL
Development: `http://localhost:4000/api`
Production: `/api` (same-origin via Next.js API routes)

## Authentication
All protected endpoints require JWT authentication via httpOnly cookie or `Authorization: Bearer <token>` header.

## Response Format
```json
{
  "success": true,
  "data": {},
  "error": null,
  "pagination": { "page": 1, "limit": 20, "total": 100 }
}
```

## Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /auth/signup | Register new user | No |
| POST | /auth/login | Log in with email/password | No |
| POST | /auth/google | Log in with Google OAuth | No |
| POST | /auth/logout | Log out, clear session | Yes |
| GET | /auth/me | Get current user profile | Yes |
| PATCH | /auth/profile | Update profile | Yes |
| GET | /auth/sessions | List active sessions | Yes |
| DELETE | /auth/sessions/:id | Revoke a session | Yes |
| POST | /auth/forgot-password | Send reset email | No |
| POST | /auth/reset-password | Reset password with token | No |

### Projects
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /projects | List projects (paginated) | Yes |
| POST | /projects | Create project | Yes |
| GET | /projects/:id | Get project details | Yes |
| PATCH | /projects/:id | Update project | Yes |
| DELETE | /projects/:id | Delete project | Yes |
| GET | /projects/:id/history | Get activity history | Yes |

### AI Analyst
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /analyst | List analysis sessions | Yes |
| POST | /analyst | Start new analysis | Yes |
| GET | /analyst/:id | Get session details | Yes |
| POST | /analyst/:id/answer | Answer current question | Yes |

### Voice Meetings
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /meetings | List meetings (paginated) | Yes |
| POST | /meetings | Create meeting | Yes |
| GET | /meetings/:id | Get meeting with transcripts | Yes |
| PATCH | /meetings/:id | Update meeting status | Yes |
| DELETE | /meetings/:id | Delete meeting | Yes |
| GET | /meetings/:id/transcripts | Get meeting transcripts | Yes |
| POST | /meetings/:id/transcripts | Add transcript message | Yes |
| POST | /meetings/:id/ai-response | Get AI meeting response | Yes |
| POST | /meetings/:id/summary | Generate meeting summary | Yes |

### Documents
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /documents | List documents | Yes |
| POST | /documents | Create document | Yes |
| GET | /documents/:id | Get document | Yes |
| PATCH | /documents/:id | Update document | Yes |
| DELETE | /documents/:id | Delete document | Yes |
| POST | /documents/:id/share | Create share link | Yes |
| DELETE | /documents/:id/share/:linkId | Revoke share link | Yes |
| GET | /documents/:id/versions | List versions | Yes |
| POST | /documents/generate | Generate document with AI | Yes |
| POST | /documents/generate-all | Generate all documents | Yes |

### Document Types (for Generation)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /documents/generate | Body: { documentType, context } |
| Body | context.name | Project name |
| Body | context.description | Project description |
| Body | context.vision | Project vision (optional) |
| Body | context.keyFeatures | Feature list (optional) |
| Body | context.targetUsers | User list (optional) |
| Body | context.techStack | Technology list (optional) |

### Chats
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /chats | List conversations | Yes |
| POST | /chats | Create conversation | Yes |
| GET | /chats/:id | Get conversation | Yes |
| DELETE | /chats/:id | Delete conversation | Yes |
| GET | /chats/:id/messages | Get messages | Yes |
| POST | /chats/:id/messages | Send message | Yes |

### Templates
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /templates | List templates | Yes |
| POST | /templates | Create template | Yes |

### Exports
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /exports | List exports | Yes |
| POST | /exports | Create export job | Yes |
| GET | /exports/:id | Get export status | Yes |

## Error Codes
| Code | Meaning |
|------|---------|
| 400 | Bad Request — validation error |
| 401 | Unauthorized — missing/invalid JWT |
| 403 | Forbidden — insufficient permissions |
| 404 | Not Found — resource doesn't exist |
| 409 | Conflict — duplicate resource |
| 429 | Rate Limited — too many requests |
| 500 | Internal Server Error |
| 503 | Service Unavailable — AI not configured |

## Sample: Generate Document
**Request:**
```json
POST /api/documents/generate
{
  "documentType": "executive-summary",
  "context": {
    "name": "ReqPilot AI",
    "description": "AI-powered requirements platform...",
    "keyFeatures": ["AI Analyst", "Voice Meetings", "Document Generation"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "executive-summary",
    "label": "Executive Summary",
    "content": "# Executive Summary\n\n..."
  }
}
```
