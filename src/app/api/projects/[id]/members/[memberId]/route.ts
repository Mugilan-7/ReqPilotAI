import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { isValidId, isValidMemberRole, getProjectAccess } from '@/lib/membership'

function memberPayload(pm: Record<string, unknown>) {
  const user = (pm.user as Record<string, unknown> | null) || null
  return {
    id: (pm.id as string) || '',
    projectId: (pm.projectId as string) || '',
    userId: (pm.userId as string | null) || null,
    email: (pm.email as string) || (user?.email as string) || '',
    name: (user?.name as string | null) ?? null,
    avatarUrl: (user?.avatarUrl as string | null) ?? null,
    role: (pm.role as string) || 'VIEWER',
    status: (pm.status as string) || 'ACTIVE',
    joinedAt: (pm.joinedAt as string | null) ?? (pm.createdAt as string | null) ?? null,
    createdAt: (pm.createdAt as string) || null,
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> },
) {
  try {
    const session = await requireAuth()
    const { id, memberId } = await params
    if (!isValidId(id) || !isValidId(memberId)) {
      return Response.json({ success: false, error: 'Member not found' }, { status: 404 })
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
        { success: false, error: 'Only project owners and admins can manage members' },
        { status: 403 },
      )
    }

    const body = await req.json()
    const role = body.role
    if (!isValidMemberRole(role)) {
      return Response.json({ success: false, error: 'Invalid role' }, { status: 400 })
    }

    const member = await prisma.projectMember.findFirst({
      where: { id: memberId, projectId: id },
    })
    if (!member) {
      return Response.json({ success: false, error: 'Member not found' }, { status: 404 })
    }

    // OWNER membership cannot be demoted or reassigned here.
    if (member.role === 'OWNER' && role !== 'OWNER') {
      return Response.json(
        { success: false, error: 'The project owner role cannot be changed' },
        { status: 403 },
      )
    }

    const updated = await prisma.projectMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    })

    await prisma.activityLog.create({
      data: {
        action: 'MEMBER_UPDATED',
        entity: 'PROJECT',
        entityId: id,
        projectId: id,
        userId: session.userId,
        metadata: { memberId, role },
      },
    })

    return Response.json({
      success: true,
      data: { member: memberPayload(updated as Record<string, unknown>) },
    })
  } catch {
    return Response.json({ success: false, error: 'Member could not be updated' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> },
) {
  try {
    const session = await requireAuth()
    const { id, memberId } = await params
    if (!isValidId(id) || !isValidId(memberId)) {
      return Response.json({ success: false, error: 'Member not found' }, { status: 404 })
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
        { success: false, error: 'Only project owners and admins can remove members' },
        { status: 403 },
      )
    }

    const member = await prisma.projectMember.findFirst({
      where: { id: memberId, projectId: id },
    })
    if (!member) {
      return Response.json({ success: false, error: 'Member not found' }, { status: 404 })
    }

    if (member.role === 'OWNER') {
      return Response.json(
        { success: false, error: 'The project owner cannot be removed' },
        { status: 403 },
      )
    }

    await prisma.projectMember.delete({ where: { id: memberId } })

    // Cancel any pending invitation for this email.
    await prisma.invitation.updateMany({
      where: { projectId: id, email: member.email, status: 'PENDING' },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    })

    await prisma.activityLog.create({
      data: {
        action: 'MEMBER_REMOVED',
        entity: 'PROJECT',
        entityId: id,
        projectId: id,
        userId: session.userId,
        metadata: { memberId, email: member.email },
      },
    })

    return Response.json({ success: true, message: 'Member removed' })
  } catch {
    return Response.json({ success: false, error: 'Member could not be removed' }, { status: 500 })
  }
}
