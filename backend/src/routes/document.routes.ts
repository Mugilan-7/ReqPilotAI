import { Router } from 'express'
import { documentController } from '../controllers/document.controller'
import { authenticate } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import {
  createDocumentSchema,
  updateDocumentSchema,
  documentQuerySchema,
} from '../validators/document.validator'

const router = Router()

/**
 * @swagger
 * /api/documents:
 *   get:
 *     tags: [Documents]
 *     summary: List all documents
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
 *         name: type
 *         schema: { type: string }
 *       - in: query
 *         name: projectId
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated document list
 */
router.get('/', authenticate, validate(documentQuerySchema, 'query'), documentController.list)

/**
 * @swagger
 * /api/documents/{id}:
 *   get:
 *     tags: [Documents]
 *     summary: Get document by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Document with versions and share links
 */
router.get('/:id', authenticate, documentController.getById)

/**
 * @swagger
 * /api/documents:
 *   post:
 *     tags: [Documents]
 *     summary: Create a new document
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, type, content]
 *             properties:
 *               title: { type: string }
 *               type: { type: string }
 *               content: { type: string }
 *               projectId: { type: string, nullable: true }
 *     responses:
 *       201:
 *         description: Document created with v1
 */
router.post('/', authenticate, validate(createDocumentSchema), documentController.create)

/**
 * @swagger
 * /api/documents/{id}:
 *   patch:
 *     tags: [Documents]
 *     summary: Update a document
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *               type: { type: string }
 *     responses:
 *       200:
 *         description: Document updated with new version
 */
router.patch('/:id', authenticate, validate(updateDocumentSchema), documentController.update)

/**
 * @swagger
 * /api/documents/{id}:
 *   delete:
 *     tags: [Documents]
 *     summary: Delete a document
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Document deleted
 */
router.delete('/:id', authenticate, documentController.delete)

/**
 * @swagger
 * /api/documents/{id}/share:
 *   post:
 *     tags: [Documents]
 *     summary: Create a share link for a document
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
 *               expiresInDays: { type: integer }
 *     responses:
 *       200:
 *         description: Share link created
 */
router.post('/:id/share', authenticate, documentController.share)

/**
 * @swagger
 * /api/shared/{token}:
 *   get:
 *     tags: [Documents]
 *     summary: Get shared document by token
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Shared document data
 */
router.get('/shared/:token', documentController.getShared)

export default router
