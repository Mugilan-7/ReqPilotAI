import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import type { Prisma } from '@/lib/db/prisma-types'
import { getUserProjectIds, createProjectWithOwner, ensureOwnerMembership } from '@/lib/membership'
import { serializeProject } from '@/lib/serializers'

const COMPLETED_STATUSES: RequirementStatus[] = ['APPROVED', 'IMPLEMENTED', 'VERIFIED']

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')))
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const priority = searchParams.get('priority') || ''
    const sort = searchParams.get('sort') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const userProjectIds = await getUserProjectIds(session.userId)

    const where: Prisma.ProjectWhereInput = {}

    if (userProjectIds.length > 0) {
      where.id = { in: userProjectIds }
    } else {
      where.id = { in: [] }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { owner: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (status) {
      where.status = status as never
    }

    if (priority) {
      where.priority = priority as never
    }

    const orderBy: Prisma.ProjectOrderByWithRelationInput = {}
    if (
      ['name', 'status', 'priority', 'progress', 'dueDate', 'createdAt', 'updatedAt'].includes(sort)
    ) {
      orderBy[sort as keyof Prisma.ProjectOrderByWithRelationInput] =
        order === 'asc' ? 'asc' : 'desc'
    } else {
      orderBy.createdAt = 'desc'
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
          template: { select: { id: true, name: true, icon: true } },
          _count: { select: { requirements: true, members: true } },
        },
      }),
      prisma.project.count({ where }),
    ])

    const projectIds = projects.map((p) => p.id)
    const completedCounts =
      projectIds.length > 0
        ? await prisma.requirement.groupBy({
            by: ['projectId'],
            where: {
              projectId: { in: projectIds },
              status: { in: COMPLETED_STATUSES },
            },
            _count: { id: true },
          })
        : []

    const completedMap = new Map(completedCounts.map((c) => [c.projectId, c._count.id]))

    const data = projects.map((p) => {
      const total = p._count.requirements
      const completed = completedMap.get(p.id) ?? 0
      const computedProgress = total > 0 ? Math.round((completed / total) * 100) : 0
      return serializeProject({ ...p, progress: computedProgress })
    })

    return Response.json({
      success: true,
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const { name, description, status, priority, dueDate, templateId } = body

    if (!name || !name.trim()) {
      return Response.json({ success: false, error: 'Project name is required' }, { status: 400 })
    }

    if (!session.organizationId) {
      return Response.json({ success: false, error: 'No organization found' }, { status: 400 })
    }

    const projectData: Prisma.ProjectCreateInput = {
      name: name.trim(),
      description: description || null,
      status: (status || 'ACTIVE') as never,
      priority: (priority || 'MEDIUM') as never,
      progress: 0,
      dueDate: dueDate ? new Date(dueDate) : null,
    }

    if (templateId) {
      projectData.template = { connect: { id: templateId } }
    }

    const project = await createProjectWithOwner(
      projectData as unknown as Record<string, unknown>,
      session.userId,
      session.organizationId,
      {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        template: { select: { id: true, name: true, icon: true } },
        _count: { select: { requirements: true, members: true } },
      },
    )

    await ensureOwnerMembership(project.id, session.userId)

    await prisma.activityLog.create({
      data: {
        action: 'CREATED',
        entity: 'PROJECT',
        entityId: project.id,
        projectId: project.id,
        userId: session.userId,
        metadata: { name: project.name },
      },
    })

    return Response.json(
      { success: true, data: serializeProject({ ...project, progress: 0 }) },
      { status: 201 },
    )
  } catch {
    return Response.json({ success: false, error: 'Project could not be created' }, { status: 500 })
  }
}

type RequirementStatus = 'DRAFT' | 'REVIEW' | 'APPROVED' | 'REJECTED' | 'IMPLEMENTED' | 'VERIFIED'
