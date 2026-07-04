import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    return Response.json({ success: true, data: meeting })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch meeting' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const { title, status, summary, duration } = await req.json()

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (status !== undefined) updateData.status = status
    if (summary !== undefined) updateData.summary = summary
    if (duration !== undefined) updateData.duration = duration

    const updated = await prisma.meeting.update({
      where: { id },
      data: updateData,
    })

    return Response.json({ success: true, data: updated })
  } catch {
    return Response.json({ success: false, error: 'Failed to update meeting' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    await prisma.meeting.delete({ where: { id } })

    return Response.json({ success: true, message: 'Meeting deleted' })
  } catch {
    return Response.json({ success: false, error: 'Failed to delete meeting' }, { status: 500 })
  }
}
