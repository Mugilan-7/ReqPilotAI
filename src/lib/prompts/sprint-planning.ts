import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const sprintPlanningPrompt: PromptTemplate = {
  id: 'sprint-planning',
  label: 'Sprint Planning',
  description: 'Sprint plan with goals, backlog items, and capacity',
  systemPrompt: () =>
    `You are a Scrum Master. Create a sprint plan in markdown with goals, backlog items, capacity planning, and velocity tracking.`,
  userPrompt: (ctx: ProjectContext) => `Create a sprint plan for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure:

# Sprint Planning

## Sprint Goal
One sentence goal for this sprint.

## Team Capacity
- Sprint duration: 2 weeks
- Team size: [X] developers
- Total hours available: [X]

## Sprint Backlog

| Story ID | Description | Points | Assignee | Status |
|----------|-------------|--------|----------|--------|
| US-001 | ... | 5 | ... | To Do |

## Sprint Timeline
Week 1: Development focus
Week 2: Testing + review

## Definition of Done
- Code reviewed
- Tests passing
- Deployed to staging
- Acceptance criteria met`,
}
