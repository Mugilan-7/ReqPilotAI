import { createHash, randomBytes } from 'crypto'
import { getDb } from '@/lib/mongodb'
import { prisma } from '@/lib/prisma'

export type ProjectMemberRole = 'OWNER' | 'ADMIN' | 'BUSINESS_ANALYST' | 'DEVELOPER' | 'VIEWER'
export type ProjectMemberStatus = 'ACTIVE' | 'INVITED'

export const PROJECT_MEMBER_ROLES: ProjectMemberRole[] = [
  'OWNER',
  'ADMIN',
  'BUSINESS_ANALYST',
  'DEVELOPER',
  'VIEWER',
]

export const MANAGER_ROLES: ProjectMemberRole[] = ['OWNER', 'ADMIN']

export function isValidMemberRole(value: unknown): value is ProjectMemberRole {
  return PROJECT_MEMBER_ROLES.includes(value as ProjectMemberRole)
}

export function isValidMemberStatus(value: unknown): value is ProjectMemberStatus {
  return value === 'ACTIVE' || value === 'INVITED'
}

export function isValidId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && /^[A-Za-z0-9-]+$/.test(value)
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  return email
}

/**
 * Projects the authenticated user belongs to: any project where they are the
 * owner OR an ACTIVE project member.
 */
export async function getUserProjectIds(userId: string): Promise<string[]> {
  const db = await getDb()
  const [memberships, owned] = await Promise.all([
    db
      .collection('project_members')
      .find({ userId, status: 'ACTIVE' })
      .project({ projectId: 1 })
      .toArray(),
    db.collection('projects').find({ ownerId: userId }).project({ id: 1 }).toArray(),
  ])

  const ids = new Set<string>()
  for (const m of memberships) {
    if (m.projectId) ids.add(m.projectId as string)
  }
  for (const p of owned) {
    if (p.id) ids.add(p.id as string)
  }
  return [...ids]
}

export interface ProjectAccess {
  role: ProjectMemberRole
  memberId: string | null
}

/**
 * Returns the user's role in a project, or null if they have no access.
 * Owners are always treated as OWNER even if their membership record is missing.
 */
export async function getProjectAccess(
  projectId: string,
  userId: string,
): Promise<ProjectAccess | null> {
  const project = await prisma.project.findFirst({
    where: { id: projectId },
    select: { id: true, ownerId: true },
  })
  if (!project) return null

  if (project.ownerId === userId) {
    return { role: 'OWNER', memberId: null }
  }

  const membership = await prisma.projectMember.findFirst({
    where: { projectId, userId },
    select: { id: true, role: true, status: true },
  })

  if (membership && membership.status === 'ACTIVE') {
    return { role: membership.role as ProjectMemberRole, memberId: membership.id }
  }

  return null
}

/**
 * Ensures the project owner has an OWNER membership record.
 */
export async function ensureOwnerMembership(projectId: string, ownerId: string): Promise<void> {
  const user = await prisma.user.findFirst({
    where: { id: ownerId },
    select: { id: true, email: true },
  })
  if (!user) return

  const existing = await prisma.projectMember.findFirst({
    where: { projectId, userId: ownerId },
    select: { id: true, role: true },
  })

  if (existing) {
    if (existing.role !== 'OWNER') {
      await prisma.projectMember.update({
        where: { id: existing.id },
        data: { role: 'OWNER', status: 'ACTIVE' },
      })
    }
    return
  }

  await prisma.projectMember.create({
    data: {
      projectId,
      userId: ownerId,
      email: user.email,
      role: 'OWNER',
      status: 'ACTIVE',
      invitedBy: ownerId,
      joinedAt: new Date(),
    },
  })
}

/**
 * Creates a project and automatically adds the creator as OWNER member.
 */
export async function createProjectWithOwner(
  data: Record<string, unknown>,
  ownerId: string,
  organizationId: string,
  include?: Record<string, unknown>,
) {
  const project = await prisma.project.create({
    data: {
      ...data,
      organization: { connect: { id: organizationId } },
      owner: { connect: { id: ownerId } },
    } as never,
    include,
  })

  await ensureOwnerMembership(project.id, ownerId)
  return project
}

/**
 * Deletes a project and all of its related records (members, invitations,
 * requirements, specifications, diagrams, documents, analyses, meetings, etc.).
 */
export async function deleteProjectCascade(projectId: string): Promise<void> {
  const db = await getDb()

  await Promise.all([
    db.collection('project_members').deleteMany({ projectId }),
    db.collection('invitations').deleteMany({ projectId }),
    db.collection('requirements').deleteMany({ projectId }),
    db.collection('specifications').deleteMany({ projectId }),
    db.collection('user_stories').deleteMany({ projectId }),
    db.collection('acceptance_criteria').deleteMany({ projectId }),
    db.collection('database_entities').deleteMany({ projectId }),
    db.collection('api_endpoints').deleteMany({ projectId }),
    db.collection('risks').deleteMany({ projectId }),
    db.collection('future_enhancements').deleteMany({ projectId }),
    db.collection('diagrams').deleteMany({ projectId }),
    db.collection('exports').deleteMany({ projectId }),
    db.collection('activity_logs').deleteMany({ projectId }),
    db.collection('conversations').deleteMany({ projectId }),
    db.collection('meetings').deleteMany({ projectId }),
    db.collection('requirement_analyses').deleteMany({ projectId }),
    db.collection('templates').deleteMany({ projectId }),
  ])

  // Clean up document shares/versions and meeting transcripts whose parents are gone.
  const documents = await db
    .collection('documents')
    .find({ projectId })
    .project({ id: 1 })
    .toArray()
  const documentIds = documents.map((d) => d.id)
  if (documentIds.length > 0) {
    await Promise.all([
      db.collection('document_versions').deleteMany({ documentId: { $in: documentIds } }),
      db.collection('document_share_links').deleteMany({ documentId: { $in: documentIds } }),
    ])
  }
  await db.collection('documents').deleteMany({ projectId })

  const analyses = await db
    .collection('requirement_analyses')
    .find({ projectId })
    .project({ id: 1 })
    .toArray()
  const analysisIds = analyses.map((a) => a.id)
  if (analysisIds.length > 0) {
    await db.collection('analysis_messages').deleteMany({ analysisId: { $in: analysisIds } })
  }

  const meetings = await db.collection('meetings').find({ projectId }).project({ id: 1 }).toArray()
  const meetingIds = meetings.map((m) => m.id)
  if (meetingIds.length > 0) {
    await db.collection('meeting_transcripts').deleteMany({ meetingId: { $in: meetingIds } })
  }

  const conversations = await db
    .collection('conversations')
    .find({ projectId })
    .project({ id: 1 })
    .toArray()
  const conversationIds = conversations.map((c) => c.id)
  if (conversationIds.length > 0) {
    await db.collection('messages').deleteMany({ conversationId: { $in: conversationIds } })
  }

  await prisma.project.delete({ where: { id: projectId } })
}

// ---------------------------------------------------------------------------
// Invitation tokens
// ---------------------------------------------------------------------------

export function generateInvitationToken(): string {
  return randomBytes(32).toString('hex')
}

export function hashInvitationToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function invitationExpiresAt(days = 7): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
}
