import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { createProjectWithOwner } from '@/lib/membership'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await requireAuth()
    const { userId } = session

    const analysis = await prisma.requirementAnalysis.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    })

    if (!analysis) {
      return Response.json({ success: false, error: 'Analysis session not found' }, { status: 404 })
    }

    if (analysis.userId !== userId) {
      return Response.json({ success: false, error: 'Access denied' }, { status: 403 })
    }

    if (analysis.status !== 'COMPLETED') {
      return Response.json(
        { success: false, error: 'Analysis must be completed before generating requirements' },
        { status: 400 },
      )
    }

    const context = analysis.context as Record<string, unknown> | null
    const identifiedRequirements =
      (context?.identifiedRequirements as {
        area: string
        description: string
        priority?: string
      }[]) || []

    if (identifiedRequirements.length === 0) {
      return Response.json(
        { success: false, error: 'No requirements identified during analysis' },
        { status: 400 },
      )
    }

    const project = analysis.projectId
      ? await prisma.project.findUnique({ where: { id: analysis.projectId } })
      : null

    if (analysis.projectId && !project) {
      return Response.json({ success: false, error: 'Linked project not found' }, { status: 404 })
    }

    let targetProjectId = analysis.projectId
    if (!targetProjectId) {
      const org = await prisma.organization.findFirst({ where: { slug: 'default' } })
      if (!org) {
        return Response.json(
          { success: false, error: 'No default organization found. Create a project first.' },
          { status: 400 },
        )
      }
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { organizationId: true },
      })
      const newProject = await createProjectWithOwner(
        {
          name: `${analysis.projectIdea} - Requirements`,
          description: `Requirements generated from AI analysis: ${analysis.projectIdea}`,
        },
        userId,
        user?.organizationId || org.id,
      )
      targetProjectId = newProject.id
      await prisma.requirementAnalysis.update({
        where: { id },
        data: { projectId: targetProjectId },
      })
    }

    const areaToType: Record<string, string> = {
      PROJECT_OVERVIEW: 'NON_FUNCTIONAL',
      USER_TYPES: 'FUNCTIONAL',
      CORE_FEATURES: 'FUNCTIONAL',
      DATA_ENTITIES: 'TECHNICAL',
      BUSINESS_RULES: 'BUSINESS',
      INTEGRATIONS: 'TECHNICAL',
      NON_FUNCTIONAL: 'NON_FUNCTIONAL',
      DEPLOYMENT: 'TECHNICAL',
      COMPLIANCE: 'BUSINESS',
    }

    const frRequirements = identifiedRequirements.filter(
      (r) => areaToType[r.area] === 'FUNCTIONAL' || areaToType[r.area] === 'BUSINESS',
    )
    const nfrRequirements = identifiedRequirements.filter(
      (r) => areaToType[r.area] === 'NON_FUNCTIONAL' || areaToType[r.area] === 'TECHNICAL',
    )

    const createdRequirements = []

    for (let i = 0; i < frRequirements.length; i++) {
      const req = frRequirements[i]
      const type = areaToType[req.area] === 'BUSINESS' ? 'BUSINESS' : 'FUNCTIONAL'
      const reqRecord = await prisma.requirement.create({
        data: {
          title: `REQ-${String(i + 1).padStart(3, '0')}: ${req.description.slice(0, 80)}`,
          description: req.description,
          type: type as 'FUNCTIONAL' | 'NON_FUNCTIONAL' | 'BUSINESS' | 'TECHNICAL',
          status: 'DRAFT',
          priority: (req.priority || 'MEDIUM') as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
          projectId: targetProjectId!,
          createdById: userId,
        },
      })
      createdRequirements.push(reqRecord)
    }

    for (let i = 0; i < nfrRequirements.length; i++) {
      const req = nfrRequirements[i]
      const reqRecord = await prisma.requirement.create({
        data: {
          title: `REQ-${String(frRequirements.length + i + 1).padStart(3, '0')}: ${req.description.slice(0, 80)}`,
          description: req.description,
          type: 'NON_FUNCTIONAL',
          status: 'DRAFT',
          priority: (req.priority || 'MEDIUM') as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
          projectId: targetProjectId!,
          createdById: userId,
        },
      })
      createdRequirements.push(reqRecord)
    }

    if (analysis.projectIdea) {
      const overviewReq = await prisma.requirement.create({
        data: {
          title: `Project Overview: ${analysis.projectIdea.slice(0, 60)}`,
          description: analysis.projectIdea,
          type: 'BUSINESS',
          status: 'DRAFT',
          priority: 'HIGH',
          projectId: targetProjectId!,
          createdById: userId,
        },
      })
      createdRequirements.unshift(overviewReq)
    }

    return Response.json({
      success: true,
      data: {
        projectId: targetProjectId,
        requirements: createdRequirements.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          type: r.type,
          status: r.status,
          priority: r.priority,
        })),
        total: createdRequirements.length,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate requirements'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}
