import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireAuth()
    const meetings = await prisma.meeting.findMany({
      where: { userId: session.userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        transcripts: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { content: true, role: true },
        },
        _count: { select: { transcripts: true } },
      },
    })
    return Response.json({ success: true, data: meetings })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch meetings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { title } = await req.json()

    const meeting = await prisma.meeting.create({
      data: {
        title: title || 'Voice Meeting',
        userId: session.userId,
      },
    })

    await prisma.activityLog.create({
      data: {
        action: 'CREATED',
        entity: 'MEETING',
        entityId: meeting.id,
        userId: session.userId,
        metadata: { title: meeting.title },
      },
    })

    return Response.json({ success: true, data: meeting }, { status: 201 })
  } catch {
    return Response.json({ success: false, error: 'Failed to create meeting' }, { status: 500 })
  }
}
