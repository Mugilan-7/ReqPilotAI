import { prisma } from '../database/prisma'
import type { Prisma } from '@prisma/client'

export const chatRepository = {
  findConversations(params: { userId: string; page: number; limit: number; projectId?: string }) {
    const where: Prisma.ConversationWhereInput = { userId: params.userId }
    if (params.projectId) where.projectId = params.projectId

    return prisma.$transaction([
      prisma.conversation.findMany({
        where,
        include: {
          project: { select: { id: true, name: true } },
          _count: { select: { messages: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.conversation.count({ where }),
    ])
  },

  findConversationById(id: string) {
    return prisma.conversation.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
    })
  },

  createConversation(data: Prisma.ConversationCreateInput) {
    return prisma.conversation.create({ data })
  },

  updateConversation(id: string, data: Prisma.ConversationUpdateInput) {
    return prisma.conversation.update({ where: { id }, data })
  },

  deleteConversation(id: string) {
    return prisma.conversation.delete({ where: { id } })
  },

  addMessage(data: Prisma.MessageCreateInput) {
    return prisma.message.create({ data })
  },

  getMessages(conversationId: string) {
    return prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    })
  },
}
