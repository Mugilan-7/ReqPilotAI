import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import type { Prisma } from '@/lib/db/prisma-types'
import { isValidId, getProjectAccess, deleteProjectCascade } from '@/lib/membership'
import { serializeProject } from '@/lib/serializers'

const COMPLETED_STATUSES = ['APPROVED', 'IMPLEMENTED', 'VERIFIED']

function computeProgress(requirements: { status: string }[]): number {
  if (requirements.length === 0) return 0
  const completed = requirements.filter((r) => COMPLETED_STATUSES.includes(r.status)).length
  return Math.round((completed / requirements.length) * 100)
}

const projectInclude = {
  owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
  template: { select: { id: true, name: true, icon: true } },
  projectMembers: {
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  },
  requirements: { select: { id: true, title: true, status: true, priority: true, type: true } },
  documents: {
    select: { id: true, title: true, type: true, createdAt: true },
  },
  meetings: {
    select: { id: true, title: true, status: true, createdAt: true },
  },
  activityLogs: {
    take: 20,
    orderBy: { createdAt: 'desc' as const },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  },
  _count: { select: { requirements: true, projectMembers: true } },
} satisfies Prisma.ProjectInclude

function mapMembers(project: {
  projectMembers?: Array<Record<string, unknown>>
  owner?: Record<string, unknown> | null
}) {
  const ownerSeen = new Set<string>()
  const members = (project.projectMembers || [])
    .filter((pm) => pm && typeof pm === 'object')
    .map((pm) => {
      const user = (pm.user as Record<string, unknown> | null) || null
      const userId = (pm.userId as string | null) || null
      if (userId) ownerSeen.add(userId)
      return {
        id: (user?.id as string | null) || (pm.id as string) || userId,
        name: (user?.name as string | null) ?? null,
        email: (pm.email as string | null) || (user?.email as string | null) || '',
        avatarUrl: (user?.avatarUrl as string | null) ?? null,
        role: (pm.role as string | null) || 'VIEWER',
        status: (pm.status as string | null) || 'ACTIVE',
        joinedAt: (pm.joinedAt as string | null) ?? (pm.createdAt as string | null) ?? null,
      }
    })

  // Synthesize the owner entry if the project has no membership records yet
  // (e.g. projects created before the membership model existed).
  const owner = (project.owner ?? null) as {
    id?: string
    name?: string | null
    email?: string | null
    avatarUrl?: string | null
  } | null
  const ownerId = owner?.id
  if (ownerId && !ownerSeen.has(ownerId)) {
    members.unshift({
      id: ownerId,
      name: owner?.name ?? null,
      email: owner?.email ?? '',
      avatarUrl: owner?.avatarUrl ?? null,
      role: 'OWNER',
      status: 'ACTIVE',
      joinedAt: null,
    })
  }

  return members
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    if (!isValidId(id)) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const project = await prisma.project.findFirst({
      where: { id },
      include: projectInclude,
    })

    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const access = await getProjectAccess(id, session.userId)
    if (!access) {
      return Response.json(
        { success: false, error: 'You do not have access to this project' },
        { status: 403 },
      )
    }

    return Response.json({
      success: true,
      data: serializeProject({
        ...project,
        members: mapMembers(project),
        _count: {
          requirements: project._count.requirements,
          members: project._count.projectMembers,
        },
        progress: computeProgress(project.requirements),
      }),
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch project' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    if (!isValidId(id)) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const access = await getProjectAccess(id, session.userId)
    if (!access) {
      return Response.json(
        { success: false, error: 'You do not have access to this project' },
        { status: 403 },
      )
    }
    if (access.role !== 'OWNER' && access.role !== 'ADMIN') {
      return Response.json(
        { success: false, error: 'Only project owners and admins can update projects' },
        { status: 403 },
      )
    }

    const body = await req.json()
    const { name, description, status, priority, dueDate } = body

    const existing = await prisma.project.findFirst({
      where: { id },
      select: { id: true },
    })
    if (!existing) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = String(name).trim()
    if (description !== undefined) updateData.description = description
    if (status !== undefined) updateData.status = status
    if (priority !== undefined) updateData.priority = priority
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: projectInclude,
    })

    await prisma.activityLog.create({
      data: {
        action: 'UPDATED',
        entity: 'PROJECT',
        entityId: project.id,
        projectId: project.id,
        userId: session.userId,
        metadata: { changes: Object.keys(updateData) },
      },
    })

    return Response.json({
      success: true,
      data: serializeProject({
        ...project,
        members: mapMembers(project),
        _count: {
          requirements: project._count.requirements,
          members: project._count.projectMembers,
        },
        progress: computeProgress(project.requirements),
      }),
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to update project' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    if (!isValidId(id)) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const project = await prisma.project.findFirst({
      where: { id },
      select: { id: true, ownerId: true, name: true },
    })
    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const access = await getProjectAccess(id, session.userId)
    if (!access || access.role !== 'OWNER') {
      return Response.json(
        { success: false, error: 'Only the project owner can delete this project' },
        { status: 403 },
      )
    }

    await prisma.activityLog.create({
      data: {
        action: 'DELETED',
        entity: 'PROJECT',
        entityId: project.id,
        projectId: project.id,
        userId: session.userId,
        metadata: { name: project.name },
      },
    })

    await deleteProjectCascade(project.id)

    return Response.json({ success: true, message: 'Project deleted' })
  } catch {
    return Response.json({ success: false, error: 'Failed to delete project' }, { status: 500 })
  }
}
