import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
      select: { id: true },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const messages = await prisma.meetingTranscript.findMany({
      where: { meetingId: id },
      orderBy: { createdAt: 'asc' },
    })

    return Response.json({ success: true, data: messages })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const { role, content } = await req.json()

    if (!content || !content.trim()) {
      return Response.json({ success: false, error: 'Content is required' }, { status: 400 })
    }

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const message = await prisma.meetingTranscript.create({
      data: {
        role: role || 'user',
        content,
        meetingId: id,
      },
    })

    await prisma.meeting.update({
      where: { id },
      data: { updatedAt: new Date() },
    })

    return Response.json({ success: true, data: message }, { status: 201 })
  } catch {
    return Response.json({ success: false, error: 'Failed to save message' }, { status: 500 })
  }
}
