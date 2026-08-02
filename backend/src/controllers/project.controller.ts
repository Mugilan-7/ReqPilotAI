import type { Request, Response, NextFunction } from 'express'
import { projectService } from '../services/project.service'

export const projectController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await projectService.list({
        organizationId: req.user!.organizationId!,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string | undefined,
        priority: req.query.priority as string | undefined,
        search: req.query.search as string | undefined,
      })
      res.json({ success: true, ...result })
    } catch (error) {
      next(error)
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.getById(String(req.params.id))
      res.json({ success: true, data: project })
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.create({
        ...req.body,
        ownerId: req.user!.userId,
        organizationId: req.user!.organizationId!,
      })
      res.status(201).json({ success: true, data: project })
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.update(String(req.params.id), req.user!.userId, req.body)
      res.json({ success: true, data: project })
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await projectService.delete(String(req.params.id), req.user!.userId)
      res.json({ success: true, message: 'Project deleted' })
    } catch (error) {
      next(error)
    }
  },
}
