import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const projectScopePrompt: PromptTemplate = {
  id: 'project-scope',
  label: 'Project Scope',
  description: 'Defines boundaries, inclusions, and exclusions',
  systemPrompt: () =>
    `You are a project manager defining project scope. Generate a clear scope document in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Define the project scope for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure with:
# Project Scope

## In Scope
What is included in this project?

## Out of Scope
What is explicitly excluded?

## Deliverables
What will be delivered?

## Constraints
Budget, time, technology, or resource constraints.

## Assumptions
What assumptions are being made?

## Success Criteria
How will success be measured?`,
}
