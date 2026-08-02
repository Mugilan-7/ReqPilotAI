import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const userStoriesPrompt: PromptTemplate = {
  id: 'user-stories',
  label: 'User Stories',
  description: 'User stories following standard template',
  systemPrompt: () =>
    `You are a product owner. Write user stories in the standard format: "As a [user], I want [goal] so that [reason]". Include acceptance criteria for each story.`,
  userPrompt: (ctx: ProjectContext) => `Write user stories for:

# Project Context
${formatProjectContext(ctx)}

Group by epic/feature area. Each story must have:
- Story ID (US-XXX)
- Title
- As a..., I want..., so that...
- Priority (HIGH/MEDIUM/LOW)
- Story Points (1, 2, 3, 5, 8, 13)
- Acceptance criteria (bullet list)`,
}
