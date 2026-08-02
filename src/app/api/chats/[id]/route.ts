import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const chat = await prisma.conversation.findFirst({
      where: { id, userId: session.userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!chat) {
      return Response.json({ success: false, error: 'Chat not found' }, { status: 404 })
    }

    return Response.json({ success: true, data: chat })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch chat' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const { title } = await req.json()

    const chat = await prisma.conversation.findFirst({
      where: { id, userId: session.userId },
    })

    if (!chat) {
      return Response.json({ success: false, error: 'Chat not found' }, { status: 404 })
    }

    const updated = await prisma.conversation.update({
      where: { id },
      data: { title },
    })

    return Response.json({ success: true, data: updated })
  } catch {
    return Response.json({ success: false, error: 'Failed to update chat' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const chat = await prisma.conversation.findFirst({
      where: { id, userId: session.userId },
    })

    if (!chat) {
      return Response.json({ success: false, error: 'Chat not found' }, { status: 404 })
    }

    await prisma.conversation.delete({ where: { id } })

    return Response.json({ success: true, message: 'Chat deleted' })
  } catch {
    return Response.json({ success: false, error: 'Failed to delete chat' }, { status: 500 })
  }
}
