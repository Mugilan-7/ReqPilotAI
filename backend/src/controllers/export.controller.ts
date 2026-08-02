import type { Request, Response, NextFunction } from 'express'
import { exportService } from '../services/export.service'

export const exportController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await exportService.list({
        userId: req.user!.userId,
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
      const exp = await exportService.getById(String(req.params.id), req.user!.userId)
      res.json({ success: true, data: exp })
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const exp = await exportService.create({
        ...req.body,
        createdById: req.user!.userId,
      })
      res.status(201).json({ success: true, data: exp })
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await exportService.delete(String(req.params.id), req.user!.userId)
      res.json({ success: true, message: 'Export deleted' })
    } catch (error) {
      next(error)
    }
  },
}
