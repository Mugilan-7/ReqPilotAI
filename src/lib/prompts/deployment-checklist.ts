import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const deploymentChecklistPrompt: PromptTemplate = {
  id: 'deployment-checklist',
  label: 'Deployment Checklist',
  description: 'Pre-deployment, deployment, and post-deployment checklists',
  systemPrompt: () =>
    `You are a DevOps engineer. Create a comprehensive deployment checklist in markdown covering pre-deployment, deployment, and post-deployment phases.`,
  userPrompt: (ctx: ProjectContext) => `Create a deployment checklist for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure:

# Deployment Checklist

## Pre-Deployment
- [ ] All tests passing
- [ ] Code reviewed
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] SSL certificates valid
- [ ] Backup taken
- ...

## Deployment Steps
1. Build artifacts
2. Run migrations
3. Deploy services
4. Verify health checks

## Post-Deployment
- [ ] Smoke tests passed
- [ ] Monitoring alerts configured
- [ ] Logs verified
- [ ] Rollback plan documented
- [ ] Stakeholders notified
- ...

## Rollback Plan
Steps to roll back if deployment fails.

## Environment Details
| Environment | URL | Server | Database |
|-------------|-----|--------|----------|
| Production | ... | ... | ... |
| Staging | ... | ... | ... |`,
}
