import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { getUserProjectIds } from '@/lib/membership'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const refreshKey = searchParams.get('refresh') || '0'

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        organizationId: true,
      },
    })

    if (!user) {
      return Response.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    const userProjectIds = await getUserProjectIds(session.userId)

    const projectWhere =
      userProjectIds.length > 0 ? { id: { in: userProjectIds } } : { id: { in: [] } }

    const [
      activeProjects,
      completedProjects,
      totalRequirements,
      totalSpecifications,
      totalUserStories,
      totalDatabaseEntities,
      totalApiEndpoints,
      totalRisks,
      totalFutureEnhancements,
      recentProjects,
      projectsWithMembers,
    ] = await Promise.all([
      prisma.project.count({
        where: { ...projectWhere, status: 'ACTIVE' },
      }),
      prisma.project.count({
        where: { ...projectWhere, status: 'COMPLETED' },
      }),
      userProjectIds.length > 0
        ? prisma.requirement.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.specification.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.userStory.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.databaseEntity.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.aPIEndpoint.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.risk.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.futureEnhancement.count({
            where: { projectId: { in: userProjectIds } },
          })
        : Promise.resolve(0),
      userProjectIds.length > 0
        ? prisma.project.findMany({
            where: { id: { in: userProjectIds } },
            orderBy: { updatedAt: 'desc' },
            take: 5,
            include: {
              owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
              _count: { select: { members: true, requirements: true } },
            },
          })
        : Promise.resolve([]),
      // NOTE: `members` is a derived relation in the MongoDB adapter — it must be
      // loaded via `include`, not `select`. `select` returns it as undefined.
      userProjectIds.length > 0
        ? prisma.project.findMany({
            where: { id: { in: userProjectIds } },
            include: { members: { select: { userId: true } } },
          })
        : Promise.resolve([]),
    ])

    // Recent activity is an optional section: if the activity feed is
    // unavailable, the rest of the dashboard must still load.
    let recentActivities: unknown[] = []
    try {
      recentActivities =
        userProjectIds.length > 0
          ? ((await prisma.activityLog.findMany({
              where: { projectId: { in: userProjectIds } },
              orderBy: { createdAt: 'desc' },
              take: 10,
              include: {
                user: { select: { id: true, name: true, email: true, avatarUrl: true } },
                project: { select: { id: true, name: true } },
              },
            })) as unknown[])
          : []
    } catch (err) {
      console.error('[DASHBOARD] Activity feed failed (degrading):', err)
    }

    const teamMemberIds = new Set<string>()
    for (const p of projectsWithMembers) {
      for (const m of (p.members as Array<{ userId: string | null }> | null) ?? []) {
        if (m?.userId) teamMemberIds.add(m.userId)
      }
    }

    return Response.json({
      success: true,
      data: {
        refreshKey,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatarUrl: user.avatarUrl,
        },
        activeProjects,
        completedProjects,
        totalRequirements,
        totalSpecifications,
        totalUserStories,
        totalDatabaseEntities,
        totalApiEndpoints,
        totalRisks,
        totalFutureEnhancements,
        teamMembers: teamMemberIds.size,
        recentProjects: recentProjects.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          status: p.status,
          priority: p.priority,
          progress: p.progress ?? 0,
          dueDate: p.dueDate,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
          owner: p.owner ?? null,
          membersCount: p._count?.members ?? 0,
          requirementsCount: p._count?.requirements ?? 0,
        })),
        recentActivities: recentActivities.map((a) => ({
          id: (a as Record<string, unknown>).id,
          action: (a as Record<string, unknown>).action,
          entity: (a as Record<string, unknown>).entity,
          metadata: (a as Record<string, unknown>).metadata,
          projectId: (a as Record<string, unknown>).projectId,
          projectName:
            ((a as Record<string, unknown>).project as { name?: string } | null)?.name || null,
          user: (a as Record<string, unknown>).user ?? null,
          createdAt: (a as Record<string, unknown>).createdAt,
        })),
      },
    })
  } catch (error) {
    console.error('[DASHBOARD] Failed to load:', error)
    return Response.json({ success: false, error: 'Unable to load dashboard' }, { status: 500 })
  }
}
