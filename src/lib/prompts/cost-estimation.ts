import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const costEstimationPrompt: PromptTemplate = {
  id: 'cost-estimation',
  label: 'Cost Estimation',
  description: 'Detailed cost breakdown including development, infrastructure, and operations',
  systemPrompt: () =>
    `You are a project cost analyst. Generate a detailed cost estimation in markdown with development, infrastructure, operational costs, and ROI analysis.`,
  userPrompt: (ctx: ProjectContext) => `Estimate costs for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure:

# Cost Estimation

## Development Costs
| Category | Hours | Rate | Total |
|----------|-------|------|-------|
| Frontend | ... | ... | ... |
| Backend | ... | ... | ... |
| DevOps | ... | ... | ... |
| Testing | ... | ... | ... |
| **Total** | | | **...** |

## Infrastructure Costs (Monthly)
| Service | Cost/Month |
|---------|-----------|
| Cloud hosting | ... |
| Database | ... |
| Storage | ... |
| **Total/Month** | **...** |

## Operational Costs (Monthly)
| Item | Cost |
|------|------|
| Team salaries | ... |
| Tools & licenses | ... |
| **Total/Month** | **...** |

## Total Estimated Budget
| Phase | Cost |
|-------|------|
| Development (one-time) | ... |
| Infrastructure (annual) | ... |
| Operations (annual) | ... |
| **Year 1 Total** | **...** |

## ROI Analysis
Expected break-even timeline.`,
}
