import { chatRepository } from '../repositories/chat.repository'
import { NotFoundError, ForbiddenError } from '../errors/AppError'

export const chatService = {
  async listConversations(params: {
    userId: string
    page: number
    limit: number
    projectId?: string
  }) {
    const [data, total] = await chatRepository.findConversations(params)
    return {
      data,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit),
      },
    }
  },

  async getConversationById(id: string, userId: string) {
    const conversation = await chatRepository.findConversationById(id)
    if (!conversation) throw new NotFoundError('Conversation not found')
    if (conversation.userId !== userId) throw new ForbiddenError('Access denied')
    return conversation
  },

  async createConversation(data: {
    title: string
    userId: string
    projectId?: string | null
    organizationId?: string | null
  }) {
    return chatRepository.createConversation({
      title: data.title,
      user: { connect: { id: data.userId } },
      project: data.projectId ? { connect: { id: data.projectId } } : undefined,
      organization: data.organizationId ? { connect: { id: data.organizationId } } : undefined,
    })
  },

  async deleteConversation(id: string, userId: string) {
    const conversation = await chatRepository.findConversationById(id)
    if (!conversation) throw new NotFoundError('Conversation not found')
    if (conversation.userId !== userId) throw new ForbiddenError('Only the owner can delete')
    await chatRepository.deleteConversation(id)
  },

  async sendMessage(
    conversationId: string,
    userId: string,
    data: { content: string; role?: string },
  ) {
    const conversation = await chatRepository.findConversationById(conversationId)
    if (!conversation) throw new NotFoundError('Conversation not found')
    if (conversation.userId !== userId) throw new ForbiddenError('Access denied')

    return chatRepository.addMessage({
      role: data.role || 'user',
      content: data.content,
      conversation: { connect: { id: conversationId } },
    })
  },

  async getMessages(conversationId: string, userId: string) {
    const conversation = await chatRepository.findConversationById(conversationId)
    if (!conversation) throw new NotFoundError('Conversation not found')
    if (conversation.userId !== userId) throw new ForbiddenError('Access denied')
    return chatRepository.getMessages(conversationId)
  },

  async generateAiResponse(conversationId: string, userId: string, prompt: string) {
    const conversation = await chatRepository.findConversationById(conversationId)
    if (!conversation) throw new NotFoundError('Conversation not found')
    if (conversation.userId !== userId) throw new ForbiddenError('Access denied')

    await chatRepository.addMessage({
      role: 'user',
      content: prompt,
      conversation: { connect: { id: conversationId } },
    })

    const aiMessage = await chatRepository.addMessage({
      role: 'assistant',
      content: `This is a simulated AI response to: "${prompt}". In production, this would call an LLM API.`,
      conversation: { connect: { id: conversationId } },
    })

    return aiMessage
  },
}
