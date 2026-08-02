import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const functionalRequirementsPrompt: PromptTemplate = {
  id: 'functional-requirements',
  label: 'Functional Requirements',
  description: 'Detailed functional requirements with IDs and priorities',
  systemPrompt: () =>
    `You are a requirements analyst. Generate detailed functional requirements in markdown.`,
  userPrompt: (ctx: ProjectContext) => `List all functional requirements for:

# Project Context
${formatProjectContext(ctx)}

Each requirement must have: FR-XXX ID, title, description, priority (HIGH/MEDIUM/LOW), and actor.

Group by module/feature area.

# Output Format
Structure with:
# Functional Requirements

## Module 1: [Name]
| ID | Title | Description | Priority | Actor |
|----|-------|-------------|----------|-------|
| FR-001 | ... | ... | HIGH | ... |

## Module 2: [Name]
...`,
}
