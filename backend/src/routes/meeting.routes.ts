import { Router } from 'express'
import { meetingController } from '../controllers/meeting.controller'
import { authenticate } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import {
  createMeetingSchema,
  updateMeetingSchema,
  addTranscriptSchema,
  meetingQuerySchema,
} from '../validators/meeting.validator'

const router = Router()

/**
 * @swagger
 * /api/meetings:
 *   get:
 *     tags: [Meetings]
 *     summary: List all meetings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, PAUSED, COMPLETED] }
 *       - in: query
 *         name: projectId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated meeting list
 */
router.get('/', authenticate, validate(meetingQuerySchema, 'query'), meetingController.list)

/**
 * @swagger
 * /api/meetings/{id}:
 *   get:
 *     tags: [Meetings]
 *     summary: Get meeting by ID with transcripts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Meeting data
 */
router.get('/:id', authenticate, meetingController.getById)

/**
 * @swagger
 * /api/meetings:
 *   post:
 *     tags: [Meetings]
 *     summary: Start a new meeting
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               projectId: { type: string, nullable: true }
 *     responses:
 *       201:
 *         description: Meeting created
 */
router.post('/', authenticate, validate(createMeetingSchema), meetingController.create)

/**
 * @swagger
 * /api/meetings/{id}:
 *   patch:
 *     tags: [Meetings]
 *     summary: Update meeting (status, summary, duration)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               status: { type: string, enum: [ACTIVE, PAUSED, COMPLETED] }
 *               summary: { type: string, nullable: true }
 *               duration: { type: integer }
 *     responses:
 *       200:
 *         description: Meeting updated
 */
router.patch('/:id', authenticate, validate(updateMeetingSchema), meetingController.update)

/**
 * @swagger
 * /api/meetings/{id}:
 *   delete:
 *     tags: [Meetings]
 *     summary: Delete a meeting
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Meeting deleted
 */
router.delete('/:id', authenticate, meetingController.delete)

/**
 * @swagger
 * /api/meetings/{id}/transcripts:
 *   get:
 *     tags: [Meetings]
 *     summary: Get meeting transcripts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Transcript list
 */
router.get('/:id/transcripts', authenticate, meetingController.getTranscripts)

/**
 * @swagger
 * /api/meetings/{id}/transcripts:
 *   post:
 *     tags: [Meetings]
 *     summary: Add a transcript entry
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role, content]
 *             properties:
 *               role: { type: string, enum: [user, assistant, system] }
 *               content: { type: string }
 *     responses:
 *       201:
 *         description: Transcript added
 */
router.post(
  '/:id/transcripts',
  authenticate,
  validate(addTranscriptSchema),
  meetingController.addTranscript,
)

export default router
