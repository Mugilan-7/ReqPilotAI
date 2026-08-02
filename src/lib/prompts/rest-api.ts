import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const restApiPrompt: PromptTemplate = {
  id: 'rest-api',
  label: 'REST API',
  description: 'Complete REST API documentation with endpoints and schemas',
  systemPrompt: () =>
    `You are an API architect. Document the REST API in markdown with endpoints, request/response schemas, and error codes.`,
  userPrompt: (ctx: ProjectContext) => `Document the REST API for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Include:
# REST API

## Base URL
/api/v1

## Authentication
Auth method (JWT, OAuth, etc.)

## Endpoints
Grouped by resource:

### [Resource]
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /resource | List all | Required |
| POST | /resource | Create | Required |
| GET | /resource/:id | Get by ID | Required |
| PATCH | /resource/:id | Update | Required |
| DELETE | /resource/:id | Delete | Admin |

**Request Body:**
\`\`\`json
{ ... }
\`\`\`

**Response:**
\`\`\`json
{ ... }
\`\`\`

## Error Codes
| Code | Meaning |
|------|---------|
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Rate Limited |
| 500 | Server Error |`,
}
