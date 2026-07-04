import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const project = await prisma.project.findFirst({
      where: { id, organizationId: session.organizationId! },
      select: { id: true },
    })

    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const activities = await prisma.activity.findMany({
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
