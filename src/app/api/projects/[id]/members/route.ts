import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import {
  isValidId,
  normalizeEmail,
  isValidMemberRole,
  getProjectAccess,
  generateInvitationToken,
  hashInvitationToken,
  invitationExpiresAt,
} from '@/lib/membership'
import { sendProjectInvitationEmail } from '@/lib/email'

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

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    const [project, memberships] = await Promise.all([
      prisma.project.findFirst({
        where: { id },
        select: { id: true, ownerId: true, name: true, createdAt: true },
      }),
      prisma.projectMember.findMany({
        where: { projectId: id },
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      }),
    ])

    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const members = memberships.map((m) => memberPayload(m as Record<string, unknown>))

    // Ensure the owner always appears, even for projects created before memberships existed.
    if (!members.some((m) => m.userId === project.ownerId)) {
      const owner = await prisma.user.findFirst({
        where: { id: project.ownerId },
        select: { id: true, name: true, email: true, avatarUrl: true },
      })
      if (owner) {
        members.unshift({
          id: owner.id,
          projectId: project.id,
          userId: owner.id,
          email: owner.email,
          name: owner.name,
          avatarUrl: owner.avatarUrl,
          role: 'OWNER',
          status: 'ACTIVE',
          joinedAt: project.createdAt,
          createdAt: project.createdAt,
        })
      }
    }

    return Response.json({
      success: true,
      data: {
        project: { id: project.id, name: project.name },
        currentUserRole: access.role,
        members,
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to load members' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
        { success: false, error: 'Only project owners and admins can add members' },
        { status: 403 },
      )
    }

    const body = await req.json()
    const email = normalizeEmail(body.email)
    if (!email) {
      return Response.json({ success: false, error: 'Invalid email address' }, { status: 400 })
    }

    const role = body.role || 'VIEWER'
    if (!isValidMemberRole(role) || role === 'OWNER') {
      return Response.json({ success: false, error: 'Invalid role' }, { status: 400 })
    }

    const project = await prisma.project.findFirst({
      where: { id },
      select: { id: true, name: true, ownerId: true },
    })
    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const existingUser = await prisma.user.findFirst({
      where: { email },
      select: { id: true, email: true, name: true, avatarUrl: true },
    })

    // Existing ReqPilotAI user -> add as ACTIVE member.
    if (existingUser) {
      if (existingUser.id === project.ownerId) {
        return Response.json(
          { success: false, error: 'User is already a member of this project' },
          { status: 409 },
        )
      }

      const byUser = await prisma.projectMember.findFirst({
        where: { projectId: id, userId: existingUser.id },
      })
      if (byUser && byUser.status === 'ACTIVE') {
        return Response.json(
          { success: false, error: 'User is already a member of this project' },
          { status: 409 },
        )
      }

      const byEmail = await prisma.projectMember.findFirst({
        where: { projectId: id, email },
      })
      if (byEmail && byEmail.status === 'INVITED') {
        // Upgrade a pending invitation to an active membership.
        const member = await prisma.projectMember.update({
          where: { id: byEmail.id },
          data: { userId: existingUser.id, role, status: 'ACTIVE', joinedAt: new Date() },
        })
        await prisma.invitation.updateMany({
          where: { projectId: id, email, status: 'PENDING' },
          data: { status: 'ACCEPTED', acceptedAt: new Date() },
        })
        return Response.json({
          success: true,
          data: { member: memberPayload(member as Record<string, unknown>), invited: false },
        })
      }

      const member = await prisma.projectMember.create({
        data: {
          projectId: id,
          userId: existingUser.id,
          email: existingUser.email,
          role,
          status: 'ACTIVE',
          invitedBy: session.userId,
          joinedAt: new Date(),
        },
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      })

      await prisma.activityLog.create({
        data: {
          action: 'MEMBER_ADDED',
          entity: 'PROJECT',
          entityId: project.id,
          projectId: project.id,
          userId: session.userId,
          metadata: { email, role },
        },
      })

      return Response.json({
        success: true,
        data: { member: memberPayload(member as Record<string, unknown>), invited: false },
      })
    }

    // No ReqPilotAI user -> create an invitation.
    const existingByEmail = await prisma.projectMember.findFirst({
      where: { projectId: id, email },
    })
    if (existingByEmail && existingByEmail.status === 'INVITED') {
      return Response.json(
        { success: false, error: 'Invitation already exists for this email' },
        { status: 409 },
      )
    }
    const pendingInvite = await prisma.invitation.findFirst({
      where: { projectId: id, email, status: 'PENDING' },
    })
    if (pendingInvite) {
      return Response.json(
        { success: false, error: 'Invitation already exists for this email' },
        { status: 409 },
      )
    }

    const token = generateInvitationToken()
    const tokenHash = hashInvitationToken(token)
    const expiresAt = invitationExpiresAt()

    const member = await prisma.projectMember.create({
      data: {
        projectId: id,
        userId: null,
        email,
        role,
        status: 'INVITED',
        invitedBy: session.userId,
        joinedAt: null,
      },
    })

    await prisma.invitation.create({
      data: {
        projectId: id,
        email,
        role,
        status: 'PENDING',
        tokenHash,
        expiresAt,
        invitedBy: session.userId,
      },
    })

    let emailSent = false
    const { appUrl } = (await import('@/lib/email')).getSmtpConfig()
    if (appUrl) {
      const inviteUrl = `${appUrl}/invite/${token}`
      emailSent = await sendProjectInvitationEmail(email, project.name, inviteUrl, role)
    }

    return Response.json({
      success: true,
      data: {
        member: memberPayload(member as Record<string, unknown>),
        invited: true,
        emailSent,
        message: emailSent
          ? 'Invitation sent to ' + email
          : 'Invitation created. Email delivery is not configured.',
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Member could not be added' }, { status: 500 })
  }
}
