import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireAuth()
    const chats = await prisma.conversation.findMany({
      where: { userId: session.userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { content: true, role: true },
        },
      },
    })
    return Response.json({ success: true, data: chats })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch chats' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { title, message } = await req.json()

    const chat = await prisma.conversation.create({
      data: {
        title: title || 'New Chat',
        userId: session.userId,
      },
    })

    if (message) {
      await prisma.message.create({
        data: {
          role: 'user',
          content: message,
          conversationId: chat.id,
        },
      })
    }

    return Response.json({ success: true, data: chat }, { status: 201 })
  } catch {
    return Response.json({ success: false, error: 'Failed to create chat' }, { status: 500 })
  }
}
