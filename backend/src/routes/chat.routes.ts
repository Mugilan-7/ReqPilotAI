import { Router } from 'express'
import { chatController } from '../controllers/chat.controller'
import { authenticate } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import {
  createConversationSchema,
  sendMessageSchema,
  conversationQuerySchema,
  generateAiMessageSchema,
} from '../validators/chat.validator'

const router = Router()

/**
 * @swagger
 * /api/chats:
 *   get:
 *     tags: [AI Chat]
 *     summary: List conversations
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
 *         name: projectId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated conversation list
 */
router.get(
  '/',
  authenticate,
  validate(conversationQuerySchema, 'query'),
  chatController.listConversations,
)

/**
 * @swagger
 * /api/chats/{id}:
 *   get:
 *     tags: [AI Chat]
 *     summary: Get conversation with messages
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Conversation with messages
 */
router.get('/:id', authenticate, chatController.getConversation)

/**
 * @swagger
 * /api/chats:
 *   post:
 *     tags: [AI Chat]
 *     summary: Create a new conversation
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
 *         description: Conversation created
 */
router.post(
  '/',
  authenticate,
  validate(createConversationSchema),
  chatController.createConversation,
)

/**
 * @swagger
 * /api/chats/{id}:
 *   delete:
 *     tags: [AI Chat]
 *     summary: Delete a conversation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Conversation deleted
 */
router.delete('/:id', authenticate, chatController.deleteConversation)

/**
 * @swagger
 * /api/chats/{id}/messages:
 *   get:
 *     tags: [AI Chat]
 *     summary: Get messages in a conversation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Message list
 */
router.get('/:id/messages', authenticate, chatController.getMessages)

/**
 * @swagger
 * /api/chats/{id}/messages:
 *   post:
 *     tags: [AI Chat]
 *     summary: Send a message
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
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *               role: { type: string, enum: [user, assistant, system], default: user }
 *     responses:
 *       201:
 *         description: Message sent
 */
router.post('/:id/messages', authenticate, validate(sendMessageSchema), chatController.sendMessage)

/**
 * @swagger
 * /api/chats/generate:
 *   post:
 *     tags: [AI Chat]
 *     summary: Generate AI response
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *               conversationId: { type: string, nullable: true }
 *     responses:
 *       200:
 *         description: AI response generated
 */
router.post(
  '/generate',
  authenticate,
  validate(generateAiMessageSchema),
  chatController.generateAiResponse,
)

export default router
