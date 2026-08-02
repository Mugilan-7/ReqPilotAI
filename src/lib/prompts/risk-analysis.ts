import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const riskAnalysisPrompt: PromptTemplate = {
  id: 'risk-analysis',
  label: 'Risk Analysis',
  description: 'Risk identification, assessment, and mitigation strategies',
  systemPrompt: () =>
    `You are a risk manager. Perform a thorough risk analysis in markdown with identified risks, probability/impact ratings, and mitigation strategies.`,
  userPrompt: (ctx: ProjectContext) => `Analyze risks for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure:

# Risk Analysis

## Methodology
Risk scoring: Probability (1-5) × Impact (1-5) = Risk Score (1-25)

| Score | Level |
|-------|-------|
| 1-6 | Low |
| 7-14 | Medium |
| 15-25 | High |

## Risk Register

| ID | Risk Description | Probability | Impact | Score | Mitigation | Contingency |
|----|-----------------|-------------|--------|-------|------------|-------------|
| R-001 | ... | 3 | 4 | 12 | ... | ... |

## Risk Matrix
Visual representation of risk distribution.

## Top Risks
Top 5 risks requiring immediate attention.`,
}
