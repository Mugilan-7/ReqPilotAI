# Folder Structure

## Root
```
reqpilot-ai/
├── backend/              # Express.js Clean Architecture backend
├── docs/                 # Documentation
├── prisma/               # Prisma schema and migrations
├── public/               # Static assets
├── src/                  # Next.js frontend application
├── .env.example          # Environment variable template
├── package.json          # Root package.json (Next.js)
├── tsconfig.json         # TypeScript configuration
└── README.md             # Project README
```

## Source Code (`src/`)
```
src/
├── app/                          # Next.js App Router pages
│   ├── (dashboard)/              # Dashboard layout group
│   │   ├── ai-analyst/           # AI Business Analyst page
│   │   ├── ai-chat/              # AI Chat page
│   │   ├── dashboard/            # Main dashboard
│   │   ├── diagrams/             # Diagrams list
│   │   ├── documents/            # Documents list + detail
│   │   ├── meetings/             # Meetings list + live meeting
│   │   ├── profile/              # User profile
│   │   ├── projects/             # Projects list + detail
│   │   └── layout.tsx            # Dashboard layout with sidebar
│   ├── api/                      # Next.js API routes
│   │   ├── auth/                 # Auth endpoints (login, signup, etc.)
│   │   ├── chats/                # Chat CRUD
│   │   ├── documents/            # Document CRUD + generate
│   │   ├── meetings/             # Meeting CRUD + ai-response + summary
│   │   ├── projects/             # Project CRUD + history
│   │   └── templates/            # Template endpoints
│   └── (landing)/                # Landing page layout group
├── components/                   # Shared UI components (shadcn)
│   └── ui/                       # Button, Card, Badge, etc.
├── contexts/                     # React contexts (AuthContext)
├── features/                     # Feature-based modules
│   ├── ai-chat/                  # AI chat components
│   ├── dashboard/                # Sidebar, TopNavbar, widgets
│   ├── diagrams/                 # Diagram viewer
│   ├── documents/                # Document editor, export, share
│   ├── landing/                  # Landing page components
│   ├── meetings/                 # Voice wave, controls, conversation, summary
│   └── projects/                 # Project cards, forms, filters
└── lib/                          # Shared utilities
    ├── auth/                     # JWT, session management
    ├── prompts/                  # 18 reusable document prompt templates
    ├── prisma.ts                 # Prisma client singleton
    ├── email.ts                  # Nodemailer service
    ├── rate-limit.ts             # In-memory rate limiter
    ├── validations/              # Zod schemas
    ├── site-config.ts            # Site configuration
    └── utils.ts                  # cn() utility
```

## Backend (`backend/`)
```
backend/
├── src/
│   ├── config/                   # Environment config
│   │   └── env.ts                # Env validation and export
│   ├── controllers/              # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── project.controller.ts
│   │   ├── document.controller.ts
│   │   ├── meeting.controller.ts
│   │   ├── chat.controller.ts
│   │   ├── analyst.controller.ts
│   │   └── export.controller.ts
│   ├── database/                 # Database connection
│   │   └── prisma.ts             # Prisma singleton
│   ├── dto/                      # Data transfer objects
│   ├── errors/                   # Error hierarchy
│   │   └── AppError.ts           # Base + 6 subclasses
│   ├── middlewares/               # Express middlewares
│   │   ├── auth.ts               # JWT authentication
│   │   ├── errorHandler.ts       # Centralized error handling
│   │   ├── validate.ts           # Zod validation middleware
│   │   └── notFound.ts           # 404 handler
│   ├── repositories/             # Data access layer
│   ├── routes/                   # Route definitions
│   │   └── index.ts              # Route aggregator
│   ├── services/                 # Business logic layer
│   │   ├── llm/                  # LLM provider abstraction
│   │   │   ├── provider.interface.ts
│   │   │   ├── openai.provider.ts
│   │   │   ├── gemini.provider.ts
│   │   │   └── index.ts
│   │   ├── ai-analyst.service.ts
│   │   ├── auth.service.ts
│   │   ├── chat.service.ts
│   │   ├── document.service.ts
│   │   ├── export.service.ts
│   │   ├── meeting.service.ts
│   │   └── project.service.ts
│   ├── swagger/                  # OpenAPI 3.0 spec
│   ├── validators/               # Zod schemas for route validation
│   ├── app.ts                    # Express app setup
│   └── index.ts                  # Entry point (port 4000)
├── package.json
└── tsconfig.json
```

## Key Architecture Decisions
- **Feature-based frontend**: Components are organized by feature, not by type
- **Clean Architecture backend**: Controllers → Services → Repositories with dependency injection
- **LLM provider abstraction**: Interface-based design allows swapping OpenAI/Gemini
- **Dual API**: Next.js API routes for frontend, Express backend for external access
- **Prompt templates as code**: Each document type has a typed prompt template in `src/lib/prompts/`
