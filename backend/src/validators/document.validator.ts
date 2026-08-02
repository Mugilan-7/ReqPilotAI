import { z } from 'zod'

export const createDocumentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  type: z.string().min(1, 'Type is required').max(100),
  content: z.string().min(1, 'Content is required'),
  projectId: z.string().optional().nullable(),
})

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  type: z.string().max(100).optional(),
})

export const documentQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  type: z.string().optional(),
  projectId: z.string().optional(),
  search: z.string().optional(),
})
