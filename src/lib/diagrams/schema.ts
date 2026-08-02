import { z } from 'zod'
import { sanitizeMermaid, type MermaidExtraction } from '@/lib/diagrams/mermaid'

/**
 * Structured diagram output requested from the model. Zod-validated
 * server-side before the Mermaid source is trusted.
 */
export const diagramResponseSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  diagramType: z.string().max(64).optional(),
  mermaidCode: z.string().min(1).max(40000),
})

export type DiagramResponse = z.infer<typeof diagramResponseSchema>

/**
 * Parse a model response that is expected to be a structured JSON object.
 * Falls back to the lenient extractor when the model returns raw Mermaid
 * or a fenced block instead.
 */
export function parseDiagramResponse(
  text: string,
  fallback: (raw: string) => MermaidExtraction,
): MermaidExtraction {
  const input = text.trim()
  if (!(input.startsWith('{') || input.startsWith('['))) {
    return fallback(text)
  }

  try {
    const parsed: unknown = JSON.parse(input)
    const result = diagramResponseSchema.safeParse(parsed)
    if (result.success) {
      const code = result.data.mermaidCode
      const sanitized = sanitizeMermaid(code)
      if (sanitized.code) {
        sanitized.title = result.data.title
        sanitized.diagramType = result.data.diagramType
      }
      return sanitized
    }
  } catch {
    // Not parseable JSON — fall through to the lenient extractor.
  }

  return fallback(text)
}
