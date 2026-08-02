import { z } from 'zod'

export const startAnalysisSchema = z.object({
  projectIdea: z.string().min(10, 'Project idea must be at least 10 characters').max(10000),
  projectId: z.string().optional(),
})

export const answerQuestionSchema = z.object({
  answer: z.string().min(1, 'Answer is required').max(10000),
})
