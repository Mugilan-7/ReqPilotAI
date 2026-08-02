import type { Request, Response, NextFunction } from 'express'
import { authService } from '../services/auth.service'

export const authController = {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.signup(req.body)
      res.status(201).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const userAgent = req.headers['user-agent']
      const ipAddress = req.ip
      const result = await authService.login(req.body, userAgent, ipAddress)
      res.json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  },

  async googleLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.googleLogin(req.body)
      res.json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.forgotPassword(req.body.email)
      res.json({ success: true, message: 'If the email exists, a reset link has been sent' })
    } catch (error) {
      next(error)
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.resetPassword(req.body)
      res.json({ success: true, message: 'Password has been reset successfully' })
    } catch (error) {
      next(error)
    }
  },

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getMe(req.user!.userId)
      res.json({ success: true, data: user })
    } catch (error) {
      next(error)
    }
  },

  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await authService.getProfile(req.user!.userId)
      res.json({ success: true, data: profile })
    } catch (error) {
      next(error)
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.updateProfile(req.user!.userId, req.body)
      res.json({ success: true, data: user })
    } catch (error) {
      next(error)
    }
  },

  async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const sessions = await authService.getSessions(req.user!.userId)
      res.json({ success: true, data: sessions })
    } catch (error) {
      next(error)
    }
  },

  async revokeSession(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.revokeSession(req.body.sessionId)
      res.json({ success: true, message: 'Session revoked' })
    } catch (error) {
      next(error)
    }
  },

  async revokeAllSessions(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.revokeAllSessions(req.user!.userId)
      res.json({ success: true, message: 'All sessions revoked' })
    } catch (error) {
      next(error)
    }
  },
}
