import type { Request, Response, NextFunction } from 'express'
import { documentService } from '../services/document.service'

export const documentController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await documentService.list({
        organizationId: req.user!.organizationId!,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        type: req.query.type as string | undefined,
        projectId: req.query.projectId as string | undefined,
        search: req.query.search as string | undefined,
      })
      res.json({ success: true, ...result })
    } catch (error) {
      next(error)
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const document = await documentService.getById(String(req.params.id))
      res.json({ success: true, data: document })
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const document = await documentService.create({
        ...req.body,
        organizationId: req.user!.organizationId!,
        createdById: req.user!.userId,
      })
      res.status(201).json({ success: true, data: document })
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const document = await documentService.update(
        String(req.params.id),
        req.user!.userId,
        req.body,
      )
      res.json({ success: true, data: document })
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await documentService.delete(String(req.params.id), req.user!.userId)
      res.json({ success: true, message: 'Document deleted' })
    } catch (error) {
      next(error)
    }
  },

  async share(req: Request, res: Response, next: NextFunction) {
    try {
      const expiresInDays = req.body.expiresInDays
        ? parseInt(String(req.body.expiresInDays))
        : undefined
      const link = await documentService.share(
        String(req.params.id),
        req.user!.userId,
        expiresInDays,
      )
      res.json({ success: true, data: link })
    } catch (error) {
      next(error)
    }
  },

  async getShared(req: Request, res: Response, next: NextFunction) {
    try {
      const link = await documentService.getSharedByToken(String(req.params.token))
      res.json({ success: true, data: link })
    } catch (error) {
      next(error)
    }
  },
}
