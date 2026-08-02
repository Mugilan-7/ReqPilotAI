# ReqPilot AI — Generated Documentation

Generated on 2026-07-04

This directory contains 18 comprehensive project documentation files for the ReqPilot AI platform, generated using reusable AI prompt templates.

## Document Index

| # | Document | File | Description |
|---|----------|------|-------------|
| 1 | Executive Summary | [executive-summary.md](./executive-summary.md) | High-level overview for stakeholders |
| 2 | Project Scope | [project-scope.md](./project-scope.md) | Boundaries, inclusions, and exclusions |
| 3 | Vision | [vision.md](./vision.md) | Long-term product vision and roadmap |
| 4 | SRS | [srs.md](./srs.md) | Complete Software Requirements Specification |
| 5 | Functional Requirements | [functional-requirements.md](./functional-requirements.md) | 38 functional requirements across 7 modules |
| 6 | Non-Functional Requirements | [non-functional-requirements.md](./non-functional-requirements.md) | 44 quality attribute requirements |
| 7 | User Stories | [user-stories.md](./user-stories.md) | 12 user stories across 4 epics |
| 8 | Acceptance Criteria | [acceptance-criteria.md](./acceptance-criteria.md) | Gherkin-style acceptance tests |
| 9 | Use Cases | [use-cases.md](./use-cases.md) | 3 detailed use cases with flows |
| 10 | Database Schema | [database-schema.md](./database-schema.md) | 19 models with relationships and indexes |
| 11 | SQL | [sql.md](./sql.md) | DDL and seed SQL statements |
| 12 | REST API | [rest-api.md](./rest-api.md) | 40+ API endpoints with documentation |
| 13 | Folder Structure | [folder-structure.md](./folder-structure.md) | Full project tree with architecture notes |
| 14 | Sprint Planning | [sprint-planning.md](./sprint-planning.md) | 5-sprint plan with backlog and timeline |
| 15 | Risk Analysis | [risk-analysis.md](./risk-analysis.md) | 10 risks with scores and mitigations |
| 16 | Cost Estimation | [cost-estimation.md](./cost-estimation.md) | $659K Year 1 budget with ROI analysis |
| 17 | Test Cases | [test-cases.md](./test-cases.md) | 17 test cases across 4 modules |
| 18 | Deployment Checklist | [deployment-checklist.md](./deployment-checklist.md) | Pre/post deployment with rollback plan |

## Reusable Prompt Templates

The prompt templates used to generate these documents are located at `src/lib/prompts/`. Each template follows the same `PromptTemplate` interface:

```typescript
interface PromptTemplate {
  id: string           // Unique identifier
  label: string        // Display name
  description: string  // What this document covers
  systemPrompt(ctx: ProjectContext): string  // LLM system message
  userPrompt(ctx: ProjectContext): string    // LLM user message
}
```

To generate these documents for a different project, call the API:

```bash
POST /api/documents/generate
{
  "documentType": "executive-summary",
  "context": {
    "name": "Your Project",
    "description": "Project description...",
    "keyFeatures": ["Feature 1", "Feature 2"],
    "targetUsers": ["User 1"],
    "techStack": ["Tech 1"]
  }
}
```

Or use the frontend at `/documents` to generate all 18 documents with one click.
