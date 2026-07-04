import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const project = await prisma.project.findFirst({
      where: { id, organizationId: session.organizationId! },
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        template: { select: { id: true, name: true, icon: true } },
        members: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } },
        _count: { select: { requirements: true } },
      },
    })

    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    return Response.json({ success: true, data: project })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch project' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const body = await req.json()
    const { name, description, status, priority, progress, dueDate } = body

    const existing = await prisma.project.findFirst({
      where: { id, organizationId: session.organizationId! },
    })

    if (!existing) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name.trim()
    if (description !== undefined) updateData.description = description
    if (status !== undefined) updateData.status = status
    if (priority !== undefined) updateData.priority = priority
    if (progress !== undefined) updateData.progress = progress
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        template: { select: { id: true, name: true, icon: true } },
        _count: { select: { requirements: true, members: true } },
      },
    })

    await prisma.activity.create({
      data: {
        action: 'UPDATED',
        entity: 'PROJECT',
        entityId: project.id,
        projectId: project.id,
        userId: session.userId,
        metadata: { changes: Object.keys(updateData) },
      },
    })

    return Response.json({ success: true, data: project })
  } catch {
    return Response.json({ success: false, error: 'Failed to update project' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const existing = await prisma.project.findFirst({
      where: { id, organizationId: session.organizationId! },
    })

    if (!existing) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    await prisma.activity.create({
      data: {
        action: 'DELETED',
        entity: 'PROJECT',
        entityId: id,
        projectId: id,
        userId: session.userId,
        metadata: { name: existing.name },
      },
    })

    await prisma.project.delete({ where: { id } })

    return Response.json({ success: true, message: 'Project deleted' })
  } catch {
    return Response.json({ success: false, error: 'Failed to delete project' }, { status: 500 })
  }
}
