import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const useCasesPrompt: PromptTemplate = {
  id: 'use-cases',
  label: 'Use Cases',
  description: 'Detailed use cases with actors, preconditions, and flows',
  systemPrompt: () =>
    `You are a systems analyst. Write detailed use cases in markdown with actors, preconditions, main flow, alternative flows, and postconditions.`,
  userPrompt: (ctx: ProjectContext) => `Write use cases for:

# Project Context
${formatProjectContext(ctx)}

Each use case must include:
# Use Case UC-XXX: [Title]

**Actor:** [Primary actor]
**Description:** Brief description
**Preconditions:** What must be true before
**Postconditions:** What will be true after
**Main Flow:**
1. Step one
2. Step two
**Alternative Flows:**
- **3a.** Error condition
**Business Rules:**
- Rule 1`,
}
