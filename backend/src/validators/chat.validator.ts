import { z } from 'zod'

export const createConversationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  projectId: z.string().optional().nullable(),
})

export const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message content is required'),
  role: z.enum(['user', 'assistant', 'system']).optional().default('user'),
})

export const conversationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  projectId: z.string().optional(),
})

export const generateAiMessageSchema = z.object({
  content: z.string().min(1, 'Prompt is required'),
  conversationId: z.string().optional().nullable(),
})
