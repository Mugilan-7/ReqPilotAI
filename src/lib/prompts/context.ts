import type { ProjectContext } from '.'

/**
 * Renders a ProjectContext into a single, consistent text block that every
 * specification/diagram prompt can embed. Only populated sections are included,
 * so prompts never reference empty context.
 */
export function formatProjectContext(ctx: ProjectContext): string {
  const lines: string[] = []

  lines.push(`Project Name: ${ctx.name}`)
  if (ctx.status) lines.push(`Project Status: ${ctx.status}`)
  if (ctx.description) lines.push(`Project Description: ${ctx.description}`)
  if (ctx.vision) lines.push(`Vision: ${ctx.vision}`)

  if (ctx.keyFeatures?.length) {
    lines.push(`Key Features:\n${ctx.keyFeatures.map((f) => `- ${f}`).join('\n')}`)
  }
  if (ctx.targetUsers?.length) {
    lines.push(`Target Users:\n${ctx.targetUsers.map((u) => `- ${u}`).join('\n')}`)
  }
  if (ctx.techStack?.length) {
    lines.push(`Tech Stack:\n${ctx.techStack.map((t) => `- ${t}`).join('\n')}`)
  }

  if (ctx.functionalRequirements) {
    lines.push(`\nFunctional Requirements:\n${ctx.functionalRequirements}`)
  }
  if (ctx.nonFunctionalRequirements) {
    lines.push(`\nNon-Functional Requirements:\n${ctx.nonFunctionalRequirements}`)
  }
  if (ctx.requirements) {
    lines.push(`\nRequirements:\n${ctx.requirements}`)
  }
  if (ctx.userStories) {
    lines.push(`\nUser Stories:\n${ctx.userStories}`)
  }
  if (ctx.acceptanceCriteria) {
    lines.push(`\nAcceptance Criteria:\n${ctx.acceptanceCriteria}`)
  }
  if (ctx.databaseSchema) {
    lines.push(`\nDatabase Schema / Entities:\n${ctx.databaseSchema}`)
  }
  if (ctx.apiEndpoints) {
    lines.push(`\nREST API Endpoints:\n${ctx.apiEndpoints}`)
  }
  if (ctx.risks) {
    lines.push(`\nRisks:\n${ctx.risks}`)
  }
  if (ctx.futureEnhancements) {
    lines.push(`\nFuture Enhancements:\n${ctx.futureEnhancements}`)
  }
  if (ctx.analysisSummary) {
    lines.push(`\nAI Analysis Summary:\n${ctx.analysisSummary}`)
  }
  if (ctx.team) {
    lines.push(`\nTeam:\n${ctx.team}`)
  }
  if (ctx.existingSpecs) {
    lines.push(`\nAlready-Generated Content:\n${ctx.existingSpecs}`)
  }

  return lines.join('\n')
}
