import { z } from 'zod'

export const createMeetingSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  projectId: z.string().optional().nullable(),
})

export const updateMeetingSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  status: z.enum(['ACTIVE', 'PAUSED', 'COMPLETED']).optional(),
  summary: z.string().optional().nullable(),
  duration: z.number().int().min(0).optional(),
})

export const addTranscriptSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1, 'Content is required'),
})

export const meetingQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  status: z.enum(['ACTIVE', 'PAUSED', 'COMPLETED']).optional(),
  projectId: z.string().optional(),
})
