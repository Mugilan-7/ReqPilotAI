import type { Request, Response, NextFunction } from 'express'
import { chatService } from '../services/chat.service'

export const chatController = {
  async listConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await chatService.listConversations({
        userId: req.user!.userId,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        projectId: req.query.projectId as string | undefined,
      })
      res.json({ success: true, ...result })
    } catch (error) {
      next(error)
    }
  },

  async getConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await chatService.getConversationById(
        String(req.params.id),
        req.user!.userId,
      )
      res.json({ success: true, data: conversation })
    } catch (error) {
      next(error)
    }
  },

  async createConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await chatService.createConversation({
        ...req.body,
        userId: req.user!.userId,
        organizationId: req.user!.organizationId,
      })
      res.status(201).json({ success: true, data: conversation })
    } catch (error) {
      next(error)
    }
  },

  async deleteConversation(req: Request, res: Response, next: NextFunction) {
    try {
      await chatService.deleteConversation(String(req.params.id), req.user!.userId)
      res.json({ success: true, message: 'Conversation deleted' })
    } catch (error) {
      next(error)
    }
  },

  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const message = await chatService.sendMessage(
        String(req.params.id),
        req.user!.userId,
        req.body,
      )
      res.status(201).json({ success: true, data: message })
    } catch (error) {
      next(error)
    }
  },

  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const messages = await chatService.getMessages(String(req.params.id), req.user!.userId)
      res.json({ success: true, data: messages })
    } catch (error) {
      next(error)
    }
  },

  async generateAiResponse(req: Request, res: Response, next: NextFunction) {
    try {
      const message = await chatService.generateAiResponse(
        req.body.conversationId || String(req.params.id),
        req.user!.userId,
        req.body.content,
      )
      res.json({ success: true, data: message })
    } catch (error) {
      next(error)
    }
  },
}
