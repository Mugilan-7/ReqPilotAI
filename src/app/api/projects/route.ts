import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import type { Prisma } from '@prisma/client'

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

    const where: Prisma.ProjectWhereInput = {}

    if (session.organizationId) {
      where.organizationId = session.organizationId
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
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

    return Response.json({
      success: true,
      data: projects,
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
      dueDate: dueDate ? new Date(dueDate) : null,
      organization: { connect: { id: session.organizationId! } },
      owner: { connect: { id: session.userId } },
    }

    if (templateId) {
      projectData.template = { connect: { id: templateId } }
    }

    const project = await prisma.project.create({
      data: projectData,
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        template: { select: { id: true, name: true, icon: true } },
        _count: { select: { requirements: true, members: true } },
      },
    })

    await prisma.activity.create({
      data: {
        action: 'CREATED',
        entity: 'PROJECT',
        entityId: project.id,
        projectId: project.id,
        userId: session.userId,
        metadata: { name: project.name },
      },
    })

    return Response.json({ success: true, data: project }, { status: 201 })
  } catch {
    return Response.json({ success: false, error: 'Failed to create project' }, { status: 500 })
  }
}
