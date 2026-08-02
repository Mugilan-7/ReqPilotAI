import type { Request, Response, NextFunction } from 'express'
import { aiAnalystService } from '../services/ai-analyst.service'

export const analystController = {
  async startAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiAnalystService.startAnalysis(req.user!.userId, req.body)
      res.status(201).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  },

  async answerQuestion(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiAnalystService.answerQuestion(
        String(req.params.id),
        req.user!.userId,
        req.body.answer,
      )
      res.json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  },

  async getAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiAnalystService.getAnalysis(String(req.params.id), req.user!.userId)
      res.json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  },

  async listAnalyses(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page) || 1
      const limit = Number(req.query.limit) || 20
      const result = await aiAnalystService.listAnalyses(req.user!.userId, page, limit)
      res.json({ success: true, ...result })
    } catch (error) {
      next(error)
    }
  },
}
