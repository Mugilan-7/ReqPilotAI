import { Router } from 'express'
import { exportController } from '../controllers/export.controller'
import { authenticate } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import { createExportSchema, exportQuerySchema } from '../validators/export.validator'

const router = Router()

/**
 * @swagger
 * /api/exports:
 *   get:
 *     tags: [Exports]
 *     summary: List exports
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
 *         schema: { type: string, enum: [PENDING, PROCESSING, COMPLETED, FAILED] }
 *       - in: query
 *         name: projectId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated export list
 */
router.get('/', authenticate, validate(exportQuerySchema, 'query'), exportController.list)

/**
 * @swagger
 * /api/exports/{id}:
 *   get:
 *     tags: [Exports]
 *     summary: Get export by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Export data
 */
router.get('/:id', authenticate, exportController.getById)

/**
 * @swagger
 * /api/exports:
 *   post:
 *     tags: [Exports]
 *     summary: Create a new export
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [format, projectId]
 *             properties:
 *               format: { type: string, enum: [PDF, DOCX, CSV, JSON, MARKDOWN, HTML] }
 *               projectId: { type: string }
 *               config: { type: object, properties: { includeDiagrams: { type: boolean }, includeComments: { type: boolean }, template: { type: string } } }
 *     responses:
 *       201:
 *         description: Export created
 */
router.post('/', authenticate, validate(createExportSchema), exportController.create)

/**
 * @swagger
 * /api/exports/{id}:
 *   delete:
 *     tags: [Exports]
 *     summary: Delete an export
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Export deleted
 */
router.delete('/:id', authenticate, exportController.delete)

export default router
