import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireAuth } from '@/lib/auth'
import { hashInvitationToken } from '@/lib/membership'

async function findPendingInvite(token: string) {
  const tokenHash = hashInvitationToken(token)
  const invite = await prisma.invitation.findFirst({
    where: { tokenHash },
    include: {
      project: { select: { id: true, name: true } },
    },
  })
  if (!invite || invite.status !== 'PENDING') return null
  if (invite.expiresAt && new Date(invite.expiresAt).getTime() < Date.now()) return null
  return invite
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    const invite = await findPendingInvite(token)
    if (!invite) {
      return Response.json(
        { success: false, error: 'This invitation is invalid or has expired' },
        { status: 404 },
      )
    }

    const session = await getSession()
    const invitedUser = await prisma.user.findFirst({
      where: { email: invite.email },
      select: { id: true, name: true, email: true },
    })

    return Response.json({
      success: true,
      data: {
        project: { id: invite.project.id, name: invite.project.name },
        email: invite.email,
        role: invite.role,
        expiresAt: invite.expiresAt,
        userExists: Boolean(invitedUser),
        isSignedIn: Boolean(session),
        matchesSessionEmail: Boolean(session && invitedUser && session.userId === invitedUser.id),
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to load invitation' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const session = await requireAuth()
    const { token } = await params
    const invite = await findPendingInvite(token)
    if (!invite) {
      return Response.json(
        { success: false, error: 'This invitation is invalid or has expired' },
        { status: 404 },
      )
    }

    const user = await prisma.user.findFirst({
      where: { email: invite.email },
      select: { id: true, email: true, name: true },
    })
    if (!user || user.id !== session.userId) {
      return Response.json(
        {
          success: false,
          error: 'This invitation can only be accepted by the invited email address',
        },
        { status: 403 },
      )
    }

    const existing = await prisma.projectMember.findFirst({
      where: { projectId: invite.projectId, email: invite.email },
    })
    if (existing && existing.status === 'ACTIVE') {
      await prisma.invitation.update({
        where: { id: invite.id },
        data: { status: 'ACCEPTED', acceptedAt: new Date() },
      })
      return Response.json({
        success: true,
        message: 'You are already a member of this project',
        data: { projectId: invite.projectId, projectName: invite.project.name },
      })
    }

    if (existing && existing.status === 'INVITED') {
      const member = await prisma.projectMember.update({
        where: { id: existing.id },
        data: { userId: user.id, role: invite.role, status: 'ACTIVE', joinedAt: new Date() },
      })
      await prisma.invitation.update({
        where: { id: invite.id },
        data: { status: 'ACCEPTED', acceptedAt: new Date() },
      })
      await prisma.activityLog.create({
        data: {
          action: 'MEMBER_ACCEPTED_INVITE',
          entity: 'PROJECT',
          entityId: invite.projectId,
          projectId: invite.projectId,
          userId: user.id,
          metadata: { email: user.email, role: member.role },
        },
      })
      return Response.json({
        success: true,
        message: 'You have joined this project',
        data: { projectId: invite.projectId, projectName: invite.project.name },
      })
    }

    const member = await prisma.projectMember.create({
      data: {
        projectId: invite.projectId,
        userId: user.id,
        email: user.email,
        role: invite.role,
        status: 'ACTIVE',
        invitedBy: invite.invitedBy,
        joinedAt: new Date(),
      },
    })
    await prisma.invitation.update({
      where: { id: invite.id },
      data: { status: 'ACCEPTED', acceptedAt: new Date() },
    })
    await prisma.activityLog.create({
      data: {
        action: 'MEMBER_ACCEPTED_INVITE',
        entity: 'PROJECT',
        entityId: invite.projectId,
        projectId: invite.projectId,
        userId: user.id,
        metadata: { email: user.email, role: member.role },
      },
    })

    return Response.json({
      success: true,
      message: 'You have joined this project',
      data: { projectId: invite.projectId, projectName: invite.project.name },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to accept invitation' }, { status: 500 })
  }
}
