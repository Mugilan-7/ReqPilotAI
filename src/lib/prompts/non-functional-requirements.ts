import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const nonFunctionalRequirementsPrompt: PromptTemplate = {
  id: 'non-functional-requirements',
  label: 'Non-Functional Requirements',
  description: 'Performance, security, scalability and quality attributes',
  systemPrompt: () =>
    `You are a solutions architect. Generate comprehensive non-functional requirements in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Define non-functional requirements for:

# Project Context
${formatProjectContext(ctx)}

Cover these categories with specific, measurable requirements. Each requirement must be prefixed with a stable ID (e.g., NFR-PERF-001, NFR-SEC-001):

# Non-Functional Requirements

## Performance
Response times, throughput, resource usage.

## Scalability
Horizontal/vertical scaling, concurrent users.

## Security
Authentication, authorization, data encryption, compliance.

## Reliability
Uptime, fault tolerance, disaster recovery.

## Availability
SLA targets, maintenance windows.

## Usability
Accessibility, learnability, user experience.

## Maintainability
Code quality, documentation, deployment.

## Portability
Cross-platform, browser support, deployment environments.`,
}
