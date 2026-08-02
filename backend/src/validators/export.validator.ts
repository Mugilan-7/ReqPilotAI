import { z } from 'zod'

export const createExportSchema = z.object({
  format: z.enum(['PDF', 'DOCX', 'CSV', 'JSON', 'MARKDOWN', 'HTML']),
  projectId: z.string().min(1, 'Project ID is required'),
  config: z
    .object({
      includeDiagrams: z.boolean().optional(),
      includeComments: z.boolean().optional(),
      template: z.string().optional(),
    })
    .optional(),
})

export const exportQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED']).optional(),
  projectId: z.string().optional(),
})
