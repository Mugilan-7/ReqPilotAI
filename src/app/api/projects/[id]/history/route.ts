import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { getProjectAccess } from '@/lib/membership'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const access = await getProjectAccess(id, session.userId)
    if (!access) {
      return Response.json(
        { success: false, error: 'You do not have access to this project' },
        { status: 403 },
      )
    }

    const activities = await prisma.activityLog.findMany({
      where: { projectId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    })

    return Response.json({ success: true, data: activities })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch history' }, { status: 500 })
  }
}
