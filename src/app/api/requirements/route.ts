import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { getProjectAccess } from '@/lib/membership'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = req.nextUrl
    const projectId = searchParams.get('projectId')

    if (projectId) {
      const access = await getProjectAccess(projectId, session.userId)
      if (!access) {
        return Response.json(
          { success: false, error: 'You do not have access to this project' },
          { status: 403 },
        )
      }

      const project = await prisma.project.findUnique({
        where: { id: projectId },
        select: {
          id: true,
          name: true,
          description: true,
          status: true,
          priority: true,
          progress: true,
          createdAt: true,
          updatedAt: true,
          owner: { select: { id: true, name: true, email: true } },
        },
      })
      if (!project) {
        return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
      }

      const [
        functionalRequirements,
        nonFunctionalRequirements,
        userStories,
        acceptanceCriteria,
        databaseEntities,
        apiEndpoints,
        risks,
        futureEnhancements,
        latestSpec,
      ] = await Promise.all([
        prisma.requirement.findMany({
          where: { projectId, type: 'FUNCTIONAL' },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.requirement.findMany({
          where: { projectId, type: 'NON_FUNCTIONAL' },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.userStory.findMany({
          where: { projectId },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.acceptanceCriterion.findMany({
          where: { projectId },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.databaseEntity.findMany({
          where: { projectId },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.aPIEndpoint.findMany({
          where: { projectId },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.risk.findMany({
          where: { projectId },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.futureEnhancement.findMany({
          where: { projectId },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.specification.findFirst({
          where: { projectId },
          orderBy: { createdAt: 'desc' },
        }),
      ])

      return Response.json({
        success: true,
        data: {
          project: {
            id: project.id,
            name: project.name,
            description: project.description,
            status: project.status,
            priority: project.priority,
            progress: project.progress,
            createdAt: project.createdAt.toISOString(),
            updatedAt: project.updatedAt.toISOString(),
            owner: project.owner,
            summary: latestSpec?.summary || null,
          },
          functionalRequirements: functionalRequirements.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            priority: r.priority,
            status: r.status,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          nonFunctionalRequirements: nonFunctionalRequirements.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            priority: r.priority,
            status: r.status,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          userStories: userStories.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            priority: r.priority,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          acceptanceCriteria: acceptanceCriteria.map((r) => ({
            id: r.id,
            description: r.description,
            userStoryId: r.userStoryId,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          databaseEntities: databaseEntities.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description,
            fields: r.fields,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          apiEndpoints: apiEndpoints.map((r) => ({
            id: r.id,
            method: r.method,
            path: r.path,
            description: r.description,
            requestBody: r.requestBody,
            responseBody: r.responseBody,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          risks: risks.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            severity: r.severity,
            mitigation: r.mitigation,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
          futureEnhancements: futureEnhancements.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            priority: r.priority,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
        },
      })
    }

    const requirements = await prisma.requirement.findMany({
      where: { createdById: session.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true } },
      },
    })

    return Response.json({
      success: true,
      data: requirements.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        type: r.type,
        status: r.status,
        priority: r.priority,
        projectId: r.projectId,
        projectName: r.project?.name || null,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    })
  } catch (err) {
    console.error('[REQUIREMENTS] Failed to load:', err)
    return Response.json({ success: false, error: 'Database connection failed' }, { status: 500 })
  }
}

async function findEntity(entity: string, id: string) {
  const map: Record<string, () => Promise<unknown>> = {
    requirement: () => prisma.requirement.findUnique({ where: { id } }),
    userStory: () => prisma.userStory.findUnique({ where: { id } }),
    acceptanceCriteria: () => prisma.acceptanceCriterion.findUnique({ where: { id } }),
    databaseEntity: () => prisma.databaseEntity.findUnique({ where: { id } }),
    apiEndpoint: () => prisma.aPIEndpoint.findUnique({ where: { id } }),
    risk: () => prisma.risk.findUnique({ where: { id } }),
    futureEnhancement: () => prisma.futureEnhancement.findUnique({ where: { id } }),
  }
  return map[entity]?.()
}

async function updateEntity(entity: string, id: string, data: Record<string, unknown>) {
  switch (entity) {
    case 'requirement':
      return prisma.requirement.update({ where: { id }, data: data as never })
    case 'userStory':
      return prisma.userStory.update({ where: { id }, data: data as never })
    case 'acceptanceCriteria':
      return prisma.acceptanceCriterion.update({ where: { id }, data: data as never })
    case 'databaseEntity':
      return prisma.databaseEntity.update({ where: { id }, data: data as never })
    case 'apiEndpoint':
      return prisma.aPIEndpoint.update({ where: { id }, data: data as never })
    case 'risk':
      return prisma.risk.update({ where: { id }, data: data as never })
    case 'futureEnhancement':
      return prisma.futureEnhancement.update({ where: { id }, data: data as never })
    default:
      return null
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const { entity, id, data } = body as {
      entity: string
      id: string
      data: Record<string, unknown>
    }

    if (!entity || !id || !data) {
      return Response.json(
        { success: false, error: 'Missing entity, id, or data' },
        { status: 400 },
      )
    }

    const existing = (await findEntity(entity, id)) as { projectId?: string | null } | null
    if (!existing) {
      return Response.json({ success: false, error: `${entity} not found` }, { status: 404 })
    }

    const ownerProjectId = existing.projectId as string | null
    if (!ownerProjectId) {
      return Response.json({ success: false, error: `${entity} not found` }, { status: 404 })
    }
    const access = await getProjectAccess(ownerProjectId, session.userId)
    if (!access) {
      return Response.json(
        { success: false, error: 'You do not have access to this project' },
        { status: 403 },
      )
    }

    const updated = await updateEntity(entity, id, data)
    if (!updated) {
      return Response.json(
        { success: false, error: `Unknown entity type: ${entity}` },
        { status: 400 },
      )
    }

    return Response.json({ success: true, data: updated })
  } catch (err) {
    console.error('[REQUIREMENTS] Update failed:', err)
    return Response.json({ success: false, error: 'Failed to save changes' }, { status: 500 })
  }
}
