import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const visionPrompt: PromptTemplate = {
  id: 'vision',
  label: 'Vision',
  description: 'Long-term vision and strategic alignment',
  systemPrompt: () =>
    `You are a product strategist. Generate a compelling product vision document in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Write a product vision document for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure with:
# Product Vision

## Vision Statement
A clear, inspiring vision statement (1-2 sentences).

## Strategic Alignment
How does this align with business goals?

## Target Audience
Who will use this product?

## Value Proposition
What unique value does this provide?

## Competitive Landscape
How does this compare to alternatives?

## Future Roadmap
What does the future look like?`,
}
