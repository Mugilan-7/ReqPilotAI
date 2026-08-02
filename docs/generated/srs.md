# Software Requirements Specification

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) describes the functional and non-functional requirements for ReqPilot AI, an AI-powered software requirements management platform. It is intended for use by the development team, QA engineers, and project stakeholders.

### 1.2 Scope
ReqPilot AI is a web-based application that provides AI-assisted requirements gathering, voice meeting transcription, and automated document generation. The system serves business analysts, product managers, and development teams in creating comprehensive software documentation.

### 1.3 Definitions
- **STT**: Speech-to-Text, converting audio to written text
- **TTS**: Text-to-Speech, converting written text to spoken audio
- **LLM**: Large Language Model (OpenAI GPT-4o-mini)
- **SRS**: Software Requirements Specification
- **Clean Architecture**: Layered architecture pattern separating concerns into controllers, services, and repositories
- **Multi-Tenancy**: Data isolation model where each organization's data is separated by organizationId

### 1.4 References
- IEEE 830-1998: Recommended Practice for Software Requirements Specifications
- OpenAI API Documentation (gpt-4o-mini)
- Next.js 16 Documentation
- Prisma ORM Documentation

### 1.5 Overview
The SRS is organized into system features, external interface requirements, and non-functional requirements. Section 3 describes the major functional areas, Section 4 covers interfaces, and Section 5 addresses quality attributes.

## 2. Overall Description

### 2.1 Product Perspective
ReqPilot AI is a new product in the requirements engineering space. It consists of:
- **Frontend**: Next.js 16 App Router with React 19, Tailwind CSS v4, Framer Motion
- **Backend**: Express.js with Clean Architecture (controllers, services, repositories, middlewares)
- **Database**: PostgreSQL with Prisma ORM (19 models, 9 enums)
- **AI Layer**: OpenAI GPT-4o-mini with provider abstraction (OpenAI + Gemini stub)

### 2.2 User Characteristics
- **Business Analysts**: Moderate technical skill, primary users of AI Analyst and document generation
- **Product Managers**: Strategic thinkers, primary users of vision and scope documents
- **Developers**: Technical, primary consumers of SRS and API documentation
- **QA Engineers**: Detail-oriented, primary users of test cases and acceptance criteria
- **Administrators**: Technical, manage organizations, users, and settings

### 2.3 Assumptions & Dependencies
- **OpenAI API**: All AI features depend on a valid OpenAI API key
- **Browser APIs**: Voice features depend on Web Speech API and getUserMedia
- **PostgreSQL**: Database must be running and accessible
- **Modern Browser**: Chrome recommended for full feature support (Speech Recognition)

## 3. System Features

### 3.1 Authentication System
**Priority**: HIGH
Users can register, log in, and manage their accounts with JWT-based authentication supporting email/password and Google OAuth.

### 3.2 AI Business Analyst
**Priority**: HIGH
Conversational agent that systematically elicits requirements across 9 coverage areas, tracking state in JSON and generating structured analysis.

### 3.3 AI Voice Meetings
**Priority**: HIGH
Real-time voice meetings with STT transcription, TTS AI responses, live transcript display, and AI-generated summaries.

### 3.4 Document Generation
**Priority**: HIGH
Generate 18 document types from reusable prompt templates using OpenAI, with preview, download, and ZIP export.

### 3.5 Project Management
**Priority**: MEDIUM
Create and manage projects with status tracking, team assignments, activity history, and progress visualization.

### 3.6 Document Management
**Priority**: MEDIUM
Create, edit, version, share, and export documents with markdown editing and preview.

### 3.7 Export Engine
**Priority**: MEDIUM
Export documents to PDF, DOCX, Markdown, HTML, CSV, and JSON formats.

## 4. External Interface Requirements

### 4.1 User Interfaces
- Responsive web UI adapting to desktop and tablet viewports
- Dark/purple theme with consistent gradient accents
- Real-time updates for voice transcripts and AI responses
- Loading states, error handling, and empty states throughout

### 4.2 Hardware Interfaces
- Microphone access via getUserMedia API for voice features
- Audio output via Web Audio API for wave visualization

### 4.3 Software Interfaces
- **OpenAI API**: REST-based integration for all AI features
- **Google Identity Services**: OAuth-based authentication
- **SMTP**: Email sending for password reset and welcome emails
- **Prisma ORM**: Database access layer

### 4.4 Communication Interfaces
- HTTP/HTTPS REST API between frontend and backend
- Server-side rendering with Next.js for initial page loads
- Client-side data fetching with fetch() API

## 5. Non-Functional Requirements

### 5.1 Performance
- Page load under 2s (first contentful paint)
- API response under 500ms (p95) for non-AI endpoints
- AI response under 5s with loading indicators
- Real-time transcript update latency under 500ms

### 5.2 Security
- JWT tokens with httpOnly cookies
- bcryptjs password hashing (12 rounds)
- Rate limiting on auth endpoints
- SQL injection prevention via Prisma parameterized queries
- XSS protection via React's built-in sanitization

### 5.3 Reliability
- Graceful error handling throughout the application
- Fallback to regex-based summary when OpenAI is unavailable
- Proper cleanup of audio resources and recognition instances
- Session timeout handling with redirect to login

### 5.4 Availability
- 99.9% uptime target for the web application
- Offline-capable document viewing (static pages are pre-rendered)
- Database connection pooling for high availability

### 5.5 Scalability
- Horizontal scaling via stateless Express backend
- In-memory rate limiting (replaceable with Redis)
- Efficient database queries with proper indexing
- Pagination for list endpoints

## 6. Appendix

### A. Technology Stack
- Next.js 16, React 19, TypeScript
- Express.js, Prisma ORM, PostgreSQL
- OpenAI GPT-4o-mini
- Tailwind CSS v4, Framer Motion
- JWT, bcryptjs, jose, Nodemailer

### B. Document Types
Executive Summary, Project Scope, Vision, SRS, Functional Requirements, Non-Functional Requirements, User Stories, Acceptance Criteria, Use Cases, Database Schema, SQL, REST API, Folder Structure, Sprint Planning, Risk Analysis, Cost Estimation, Test Cases, Deployment Checklist
