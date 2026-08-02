import type { Request, Response, NextFunction } from 'express'
import { meetingService } from '../services/meeting.service'

export const meetingController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await meetingService.list({
        organizationId: req.user!.organizationId!,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string | undefined,
        projectId: req.query.projectId as string | undefined,
      })
      res.json({ success: true, ...result })
    } catch (error) {
      next(error)
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const meeting = await meetingService.getById(String(req.params.id))
      res.json({ success: true, data: meeting })
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const meeting = await meetingService.create({
        ...req.body,
        userId: req.user!.userId,
        organizationId: req.user!.organizationId,
      })
      res.status(201).json({ success: true, data: meeting })
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const meeting = await meetingService.update(String(req.params.id), req.user!.userId, req.body)
      res.json({ success: true, data: meeting })
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await meetingService.delete(String(req.params.id), req.user!.userId)
      res.json({ success: true, message: 'Meeting deleted' })
    } catch (error) {
      next(error)
    }
  },

  async addTranscript(req: Request, res: Response, next: NextFunction) {
    try {
      const transcript = await meetingService.addTranscript(
        String(req.params.id),
        req.user!.userId,
        req.body,
      )
      res.status(201).json({ success: true, data: transcript })
    } catch (error) {
      next(error)
    }
  },

  async getTranscripts(req: Request, res: Response, next: NextFunction) {
    try {
      const transcripts = await meetingService.getTranscripts(String(req.params.id))
      res.json({ success: true, data: transcripts })
    } catch (error) {
      next(error)
    }
  },
}
