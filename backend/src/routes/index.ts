import { Router } from 'express'
import authRoutes from './auth.routes'
import projectRoutes from './project.routes'
import documentRoutes from './document.routes'
import meetingRoutes from './meeting.routes'
import chatRoutes from './chat.routes'
import exportRoutes from './export.routes'
import analystRoutes from './analyst.routes'

const router = Router()

router.use('/auth', authRoutes)
router.use('/projects', projectRoutes)
router.use('/documents', documentRoutes)
router.use('/meetings', meetingRoutes)
router.use('/chats', chatRoutes)
router.use('/exports', exportRoutes)
router.use('/analyst', analystRoutes)

export default router
