import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const acceptanceCriteriaPrompt: PromptTemplate = {
  id: 'acceptance-criteria',
  label: 'Acceptance Criteria',
  description: 'Detailed acceptance criteria using Given/When/Then format',
  systemPrompt: () =>
    `You are a QA engineer. Write detailed acceptance criteria using Gherkin syntax (Given/When/Then) in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Write acceptance criteria for:

# Project Context
${formatProjectContext(ctx)}

Group by feature/module. Each criterion must use:

Scenario: [Title]
  Given [precondition]
  When [action]
  Then [expected result]

Include edge cases and error scenarios where applicable.`,
}
