# Project Scope

## In Scope
### Core Platform
- AI Business Analyst with conversational requirements elicitation
- AI Voice Meetings with real-time transcription and AI participant
- Document generation engine with 18 document type templates
- Multi-tenant organization management with role-based access
- User authentication (email/password + Google OAuth)
- Session management with JWT tokens

### Document Management
- Create, edit, version, and share project documents
- 18 document types: Executive Summary, Project Scope, Vision, SRS, Functional Requirements, Non-Functional Requirements, User Stories, Acceptance Criteria, Use Cases, Database Schema, SQL, REST API, Folder Structure, Sprint Planning, Risk Analysis, Cost Estimation, Test Cases, Deployment Checklist
- Markdown editor with preview mode
- Export to PDF, DOCX, Markdown, HTML, CSV, JSON

### AI Capabilities
- OpenAI GPT-4o-mini integration for all AI features
- Reusable prompt template system for document generation
- Conversation memory and context tracking
- JSON structured output for state management

## Out of Scope
- **Mobile native applications**: iOS/Android apps (planned for future)
- **Real-time collaborative editing**: Google Docs-style simultaneous editing
- **Custom AI model training**: Fine-tuning on user-specific data
- **Natural language querying of documents**: Ask questions about your docs
- **Integration marketplace**: Third-party plugin system
- **Offline mode**: Full offline functionality with local-first architecture
- **White-labeling**: Custom branding for enterprise customers

## Deliverables
1. **Functional Web Application** with dashboard, projects, meetings, documents, and AI features
2. **Express Backend API** with Clean Architecture (controllers, services, repositories)
3. **PostgreSQL Database Schema** with 19 models and multi-tenant isolation
4. **Reusable Prompt Library** with 18 document generation templates
5. **API Documentation** via Swagger/OpenAPI 3.0
6. **ER Diagram** and database architecture documentation

## Constraints
- **Browser Support**: Chrome, Edge, Firefox (latest 2 versions) — Speech Recognition requires Chrome
- **Deployment**: Node.js 20+, PostgreSQL 15+, compatible with Vercel/Railway/Docker
- **Budget**: Development within 3 months with 4-person team
- **Performance**: API responses under 500ms p95, AI responses under 5s
- **Security**: OWASP Top 10 compliance, GDPR-ready data handling

## Assumptions
- Users have modern browsers with microphone access for voice features
- OpenAI API key is provided by the deploying organization
- PostgreSQL database is available and properly configured
- Users have basic familiarity with software requirements concepts

## Success Criteria
- All 18 document types can be generated from project context
- Voice meetings achieve <2s transcription latency
- AI Business Analyst covers all 9 requirement areas per session
- Build and lint pass with zero errors
- API endpoints respond with correct status codes and error handling
