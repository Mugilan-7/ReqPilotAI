import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const testCasesPrompt: PromptTemplate = {
  id: 'test-cases',
  label: 'Test Cases',
  description: 'Comprehensive test cases covering functional and non-functional requirements',
  systemPrompt: () =>
    `You are a QA engineer. Write detailed test cases in markdown covering functional, integration, and edge case scenarios.`,
  userPrompt: (ctx: ProjectContext) => `Write test cases for:

# Project Context
${formatProjectContext(ctx)}

Each test case must have:

# Test Case TC-XXX: [Title]

**Module:** [Module name]
**Priority:** HIGH/MEDIUM/LOW
**Type:** Functional/Integration/Regression/Security/Performance

**Preconditions:**
- What must be set up

**Test Steps:**
1. Step one
2. Step two

**Expected Results:**
- What should happen

**Test Data:**
- Data inputs

Group by module/feature. Include edge cases and negative tests.`,
}
