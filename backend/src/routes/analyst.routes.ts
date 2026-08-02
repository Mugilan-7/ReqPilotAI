import { Router } from 'express'
import { analystController } from '../controllers/analyst.controller'
import { authenticate } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import { startAnalysisSchema, answerQuestionSchema } from '../validators/analyst.validator'

const router = Router()

/**
 * @swagger
 * /api/analyst:
 *   get:
 *     tags: [AI Business Analyst]
 *     summary: List all analysis sessions
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated session list
 */
router.get('/', authenticate, analystController.listAnalyses)

/**
 * @swagger
 * /api/analyst:
 *   post:
 *     tags: [AI Business Analyst]
 *     summary: Start a new requirements analysis session
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [projectIdea]
 *             properties:
 *               projectIdea:
 *                 type: string
 *                 minLength: 10
 *                 description: The project idea or problem statement
 *               projectId:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Analysis started with first question
 */
router.post('/', authenticate, validate(startAnalysisSchema), analystController.startAnalysis)

/**
 * @swagger
 * /api/analyst/{id}:
 *   get:
 *     tags: [AI Business Analyst]
 *     summary: Get analysis session with all messages
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Analysis session data
 */
router.get('/:id', authenticate, analystController.getAnalysis)

/**
 * @swagger
 * /api/analyst/{id}/answer:
 *   post:
 *     tags: [AI Business Analyst]
 *     summary: Answer the current question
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
 *             required: [answer]
 *             properties:
 *               answer:
 *                 type: string
 *                 description: User's answer to the current question
 *     responses:
 *       200:
 *         description: Next question or completion summary
 */
router.post(
  '/:id/answer',
  authenticate,
  validate(answerQuestionSchema),
  analystController.answerQuestion,
)

export default router
