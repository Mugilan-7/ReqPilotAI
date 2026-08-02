import { prisma } from '@/lib/prisma'
import type { ProjectContext } from '@/lib/prompts'

function listLines(
  items: unknown[] | undefined,
  fmt: (it: Record<string, unknown>) => string,
): string {
  if (!items || items.length === 0) return ''
  return items.map((it) => fmt(it as Record<string, unknown>)).join('\n')
}

/**
 * Loads REAL data from MongoDB for a project and assembles a rich, prompt-ready
 * context object. Only project data is included — never credentials, tokens, or
 * authentication material. `userId` scopes the "existing AI analysis" section to
 * the requesting user's own analyses.
 */
export async function buildProjectAIContext(
  projectId: string,
  userId?: string,
): Promise<ProjectContext> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      requirements: {
        select: {
          id: true,
          title: true,
          description: true,
          type: true,
          status: true,
          priority: true,
        },
      },
    },
  })

  const name = project?.name || ''
  const description = project?.description || ''
  const status = (project?.status as string | undefined) || undefined

  const requirements = project?.requirements || []
  const functionalRequirements = requirements
    .filter((r: { type?: string }) => (r.type || '').toUpperCase() === 'FUNCTIONAL')
    .map(
      (r: { title: string; description?: string | null; status?: string; priority?: string }) =>
        `- [${r.priority || 'MEDIUM'}] ${r.title}${r.description ? `: ${r.description}` : ''}${r.status ? ` (${r.status})` : ''}`,
    )
    .join('\n')
  const nonFunctionalRequirements = requirements
    .filter((r: { type?: string }) => (r.type || '').toUpperCase() === 'NON_FUNCTIONAL')
    .map(
      (r: { title: string; description?: string | null; status?: string; priority?: string }) =>
        `- [${r.priority || 'MEDIUM'}] ${r.title}${r.description ? `: ${r.description}` : ''}${r.status ? ` (${r.status})` : ''}`,
    )
    .join('\n')
  const allRequirements = requirements
    .map(
      (r: { type?: string; title: string; description?: string | null }) =>
        `[${r.type || 'REQUIREMENT'}] ${r.title}${r.description ? `: ${r.description}` : ''}`,
    )
    .join('\n')

  const [
    userStories,
    acceptanceCriteria,
    databaseEntities,
    apiEndpoints,
    risks,
    futureEnhancements,
    analyses,
    existingSpecs,
    members,
  ] = await Promise.all([
    prisma.userStory.findMany({
      where: { projectId },
      select: { title: true, description: true, priority: true },
    }),
    prisma.acceptanceCriterion.findMany({
      where: { projectId },
      select: { description: true, userStoryId: true },
    }),
    prisma.databaseEntity.findMany({
      where: { projectId },
      select: { name: true, description: true, fields: true },
    }),
    prisma.aPIEndpoint.findMany({
      where: { projectId },
      select: {
        method: true,
        path: true,
        description: true,
        requestBody: true,
        responseBody: true,
      },
    }),
    prisma.risk.findMany({
      where: { projectId },
      select: { title: true, description: true, severity: true, mitigation: true },
    }),
    prisma.futureEnhancement.findMany({
      where: { projectId },
      select: { title: true, description: true, priority: true },
    }),
    prisma.requirementAnalysis.findMany({
      where: { projectId, ...(userId ? { userId } : {}) },
      orderBy: { updatedAt: 'desc' as const },
      take: 5,
      select: {
        status: true,
        projectIdea: true,
        context: true,
      },
    }),
    prisma.document.findMany({
      where: { projectId },
      select: { type: true, content: true, status: true },
      orderBy: { updatedAt: 'desc' as const },
    }),
    prisma.projectMember.findMany({
      where: { projectId, status: 'ACTIVE' },
      select: { role: true, user: { select: { name: true, email: true } } },
    }),
  ])

  const context: ProjectContext = {
    name,
    description,
    status,
    requirements: allRequirements || 'No requirements defined yet.',
    functionalRequirements: functionalRequirements || undefined,
    nonFunctionalRequirements: nonFunctionalRequirements || undefined,
  }

  const userStoriesText = listLines(userStories, (u) => {
    const title = (u.title as string) || ''
    const desc = (u.description as string | null) || ''
    const priority = (u.priority as string | null) || ''
    return `- ${title}${desc ? ` — ${desc}` : ''}${priority ? ` (${priority})` : ''}`
  })
  if (userStoriesText) context.userStories = userStoriesText

  const acceptanceCriteriaText = listLines(acceptanceCriteria, (ac) => {
    const desc = (ac.description as string | null) || ''
    const storyId = (ac.userStoryId as string | null) || ''
    return `- ${desc}${storyId ? ` [user story: ${storyId}]` : ''}`
  })
  if (acceptanceCriteriaText) context.acceptanceCriteria = acceptanceCriteriaText

  const dbSchemaText = listLines(databaseEntities, (de) => {
    const fields = Array.isArray(de.fields) ? (de.fields as unknown[]).map(String).join(', ') : ''
    const desc = (de.description as string | null) || ''
    return `- ${(de.name as string) || ''}${desc ? `: ${desc}` : ''}${fields ? ` { fields: ${fields} }` : ''}`
  })
  if (dbSchemaText) context.databaseSchema = dbSchemaText

  const apiText = listLines(apiEndpoints, (api) => {
    const method = (api.method as string) || ''
    const path = (api.path as string) || ''
    const desc = (api.description as string | null) || ''
    return `- ${method} ${path}${desc ? ` — ${desc}` : ''}`
  })
  if (apiText) context.apiEndpoints = apiText

  const risksText = listLines(risks, (r) => {
    const severity = (r.severity as string | null) || ''
    const mitigation = (r.mitigation as string | null) || ''
    return `- ${(r.title as string) || ''}${severity ? ` (${severity})` : ''}${mitigation ? ` — mitigation: ${mitigation}` : ''}`
  })
  if (risksText) context.risks = risksText

  const futureText = listLines(futureEnhancements, (fe) => {
    const priority = (fe.priority as string | null) || ''
    return `- ${(fe.title as string) || ''}${priority ? ` (${priority})` : ''}`
  })
  if (futureText) context.futureEnhancements = futureText

  const completedAnalysis = analyses.find((a: { status?: string }) => a.status === 'COMPLETED')
  const analysisContext = (completedAnalysis?.context ?? null) as Record<string, unknown> | null
  const summaryParts: string[] = []
  const ctxSummary = analysisContext?.analysisSummary as string | null | undefined
  if (ctxSummary) summaryParts.push(`Summary: ${ctxSummary}`)
  const actors = analysisContext?.actors as unknown[] | undefined
  if (actors?.length)
    summaryParts.push(
      `Actors:\n${listLines(actors, (a) => `- ${(a as Record<string, unknown>).name ?? String(a)}`)}`,
    )
  const features = analysisContext?.features as unknown[] | undefined
  if (features?.length)
    summaryParts.push(
      `Features:\n${listLines(features, (f) => `- ${(f as Record<string, unknown>).title ?? (f as Record<string, unknown>).name ?? String(f)}`)}`,
    )
  const entities = analysisContext?.entities as unknown[] | undefined
  if (entities?.length)
    summaryParts.push(
      `Entities:\n${listLines(entities, (e) => `- ${(e as Record<string, unknown>).name ?? String(e)}`)}`,
    )
  if (summaryParts.length) context.analysisSummary = summaryParts.join('\n')

  const specsText = existingSpecs
    .filter((d: { status?: string }) => d.status === 'GENERATED')
    .map(
      (d: { type: string; content: string }) =>
        `--- ${d.type} ---\n${(d.content || '').slice(0, 2000)}`,
    )
    .join('\n\n')
  if (specsText) context.existingSpecs = specsText

  const teamText = members
    .map((m: { role: string; user?: { name?: string | null; email?: string | null } | null }) => {
      const u = m.user
      const label = u?.name || u?.email || 'Unknown'
      return `- ${label} (${m.role})`
    })
    .join('\n')
  if (teamText) context.team = teamText

  return context
}
