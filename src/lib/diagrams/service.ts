import { prisma } from '@/lib/prisma'
import { getProjectAccess } from '@/lib/membership'
import { buildProjectAIContext } from '@/lib/ai/context'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'
import { DIAGRAM_TYPES, getDiagramType, type DiagramType } from '@/lib/diagrams/registry'
import {
  extractMermaidSource,
  MAX_DIAGRAM_REPAIR_ATTEMPTS,
  type MermaidExtraction,
} from '@/lib/diagrams/mermaid'
import { parseDiagramResponse } from '@/lib/diagrams/schema'
import {
  buildDiagramRepairPrompt,
  buildDiagramSystemPrompt,
  buildDiagramUserPrompt,
} from '@/lib/diagrams/prompts'
import type { ProjectContext } from '@/lib/prompts'

export interface SessionScope {
  organizationId?: string | null
  userId: string
}

export interface DiagramRecord {
  id: string
  projectId: string | null
  type: string
  title: string
  description?: string | null
  definition: string
  status?: string
  source?: string | null
  generatedAt?: Date | null
  organizationId?: string | null
  createdById?: string | null
  createdAt: Date
  updatedAt: Date
}

export class DiagramError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'DiagramError'
    this.status = status
  }
}

function extractFromAIResponse(aiContent: string) {
  return parseDiagramResponse(aiContent, extractMermaidSource)
}

/**
 * Extracts Mermaid source, and if it fails validation, asks the model to repair
 * it (up to MAX_DIAGRAM_REPAIR_ATTEMPTS times) using the validation error and
 * the previous output as context.
 */
async function extractWithRepair(
  diagramType: DiagramType,
  context: ProjectContext,
  initialContent: string,
): Promise<MermaidExtraction> {
  let content = initialContent
  let extraction = extractFromAIResponse(content)
  for (let attempt = 0; attempt < MAX_DIAGRAM_REPAIR_ATTEMPTS && !extraction.code; attempt++) {
    try {
      const repairContent = await callGemini(
        buildDiagramRepairPrompt(
          diagramType.id,
          content,
          extraction.error ?? 'Invalid Mermaid diagram returned.',
          attempt + 1,
        ),
        buildDiagramSystemPrompt(diagramType.id),
      )
      content = repairContent
      extraction = extractFromAIResponse(repairContent)
    } catch (err) {
      const geminiErr = geminiErrorResponse(err)
      return { code: '', error: geminiErr?.message ?? 'AI generation failed' }
    }
  }
  return extraction
}

async function findExisting(
  session: SessionScope,
  projectId: string,
  type: string,
): Promise<DiagramRecord | null> {
  const doc = await prisma.diagram.findFirst({
    where: { projectId, type, organizationId: session.organizationId ?? undefined },
  })
  return (doc as DiagramRecord | null) ?? null
}

async function upsertDiagram(
  session: SessionScope,
  projectId: string,
  diagramType: DiagramType,
  data: Record<string, unknown>,
): Promise<DiagramRecord> {
  const existing = await findExisting(session, projectId, diagramType.id)
  const baseData = {
    title: (data.title as string) || diagramType.label,
    type: diagramType.id,
    organizationId: session.organizationId ?? undefined,
    ...data,
  }
  if (existing) {
    return (await prisma.diagram.update({
      where: { id: existing.id },
      data: baseData,
    })) as DiagramRecord
  }
  return (await prisma.diagram.create({
    data: {
      title: diagramType.label,
      type: diagramType.id,
      definition: (data.definition as string) || '',
      organizationId: session.organizationId ?? undefined,
      createdById: session.userId,
      projectId,
      ...data,
    },
  })) as DiagramRecord
}

export interface DiagramListResult {
  diagrams: DiagramRecord[]
  counts: {
    total: number
    stored: number
    aiGenerated: number
    failed: number
  }
}

export async function listDiagrams(
  session: SessionScope,
  projectId?: string,
): Promise<DiagramListResult> {
  const where: Record<string, unknown> = {
    organizationId: session.organizationId ?? undefined,
  }
  if (projectId) {
    const access = await getProjectAccess(projectId, session.userId)
    if (!access) throw new DiagramError('You do not have access to this project', 403)
    where.projectId = projectId
  }

  const diagrams = (await prisma.diagram.findMany({
    where,
    orderBy: [{ type: 'asc' }],
  })) as DiagramRecord[]

  const aiGenerated = diagrams.filter((d) => d.source === 'AI' && d.status === 'GENERATED').length
  const failed = diagrams.filter((d) => d.status === 'FAILED').length

  return {
    diagrams,
    counts: {
      total: DIAGRAM_TYPES.length,
      stored: diagrams.length,
      aiGenerated,
      failed,
    },
  }
}

export async function getDiagram(session: SessionScope, id: string): Promise<DiagramRecord> {
  const doc = (await prisma.diagram.findUnique({ where: { id } })) as DiagramRecord | null
  if (!doc) throw new DiagramError('Diagram not found', 404)
  if (doc.organizationId && doc.organizationId !== session.organizationId) {
    throw new DiagramError('Not authorized', 403)
  }
  if (doc.projectId) {
    const access = await getProjectAccess(doc.projectId, session.userId)
    if (!access) throw new DiagramError('Not authorized', 403)
  }
  return doc
}

export async function generateDiagram(
  session: SessionScope,
  projectId: string,
  type: string,
): Promise<DiagramRecord> {
  const diagramType = getDiagramType(type)
  if (!diagramType) throw new DiagramError(`Unknown diagram type: ${type}`, 400)
  if (!projectId) throw new DiagramError('projectId is required', 400)

  const project = await prisma.project.findFirst({
    where: { id: projectId, organizationId: session.organizationId ?? undefined },
  })
  if (!project) throw new DiagramError('Project not found', 404)
  const access = await getProjectAccess(projectId, session.userId)
  if (!access) throw new DiagramError('You do not have access to this project', 403)
  if (!hasGeminiKey()) throw new DiagramError('AI service is not configured.', 503)

  const context = await buildProjectAIContext(projectId, session.userId)

  await upsertDiagram(session, projectId, diagramType, {
    status: 'GENERATING',
    source: 'AI',
    definition: '',
    description: diagramType.description,
  })

  let aiContent: string
  try {
    aiContent = await callGemini(
      buildDiagramUserPrompt(type, context),
      buildDiagramSystemPrompt(type),
    )
  } catch (err) {
    await upsertDiagram(session, projectId, diagramType, {
      status: 'FAILED',
      source: 'AI',
      definition: '',
      description: diagramType.description,
    })
    const geminiErr = geminiErrorResponse(err)
    throw new DiagramError(geminiErr?.message ?? 'AI generation failed', geminiErr?.status ?? 500)
  }

  const { code, error, title } = await extractWithRepair(diagramType, context, aiContent)
  if (!code) {
    await upsertDiagram(session, projectId, diagramType, {
      status: 'FAILED',
      source: 'AI',
      definition: '',
      description: diagramType.description,
    })
    throw new DiagramError(error ?? 'Invalid Mermaid diagram returned.', 502)
  }

  return upsertDiagram(session, projectId, diagramType, {
    definition: code,
    status: 'GENERATED',
    source: 'AI',
    generatedAt: new Date(),
    title: title || diagramType.label,
    description: diagramType.description,
  })
}

export interface GenerateAllDiagramsResult {
  total: number
  succeeded: number
  failed: number
  results: { id: string; label: string; status: string; error?: string }[]
}

export async function generateAllDiagrams(
  session: SessionScope,
  projectId: string,
  options: {
    concurrency?: number
    onProgress?: (done: number, total: number, current: DiagramType) => void
    retryFailed?: boolean
  } = {},
): Promise<GenerateAllDiagramsResult> {
  const concurrency = Math.max(1, Math.min(options.concurrency ?? 2, 3))

  const project = await prisma.project.findFirst({
    where: { id: projectId, organizationId: session.organizationId ?? undefined },
  })
  if (!project) throw new DiagramError('Project not found', 404)
  const access = await getProjectAccess(projectId, session.userId)
  if (!access) throw new DiagramError('You do not have access to this project', 403)
  if (!hasGeminiKey()) throw new DiagramError('AI service is not configured.', 503)

  const context = await buildProjectAIContext(projectId, session.userId)

  const results: GenerateAllDiagramsResult['results'] = []
  let done = 0
  const total = DIAGRAM_TYPES.length

  const generateOne = async (diagramType: DiagramType) => {
    try {
      await upsertDiagram(session, projectId, diagramType, {
        status: 'GENERATING',
        source: 'AI',
        definition: '',
        description: diagramType.description,
      })
      const aiContent = await callGemini(
        buildDiagramUserPrompt(diagramType.id, context),
        buildDiagramSystemPrompt(diagramType.id),
      )
      const { code, error, title } = await extractWithRepair(diagramType, context, aiContent)
      if (!code) {
        throw new DiagramError(error ?? 'Invalid Mermaid diagram returned.', 502)
      }
      await upsertDiagram(session, projectId, diagramType, {
        definition: code,
        status: 'GENERATED',
        source: 'AI',
        generatedAt: new Date(),
        title: title || diagramType.label,
        description: diagramType.description,
      })
      results.push({ id: diagramType.id, label: diagramType.label, status: 'GENERATED' })
    } catch (err) {
      await upsertDiagram(session, projectId, diagramType, {
        status: 'FAILED',
        source: 'AI',
        definition: '',
        description: diagramType.description,
      })
      results.push({
        id: diagramType.id,
        label: diagramType.label,
        status: 'FAILED',
        error:
          err instanceof DiagramError
            ? err.message
            : (geminiErrorResponse(err)?.message ?? 'Generation failed'),
      })
    }
    done++
    options.onProgress?.(done, total, diagramType)
  }

  const workers = Array.from({ length: Math.min(concurrency, total) }, async () => {
    while (done < total) {
      const idx = done
      done++
      await generateOne(DIAGRAM_TYPES[idx])
    }
  })
  await Promise.all(workers)

  if (options.retryFailed) {
    const failed = results.filter((r) => r.status === 'FAILED')
    for (const f of failed) {
      const diagramType = DIAGRAM_TYPES.find((t) => t.id === f.id)
      if (!diagramType) continue
      try {
        await upsertDiagram(session, projectId, diagramType, {
          status: 'GENERATING',
          source: 'AI',
          definition: '',
          description: diagramType.description,
        })
        const aiContent = await callGemini(
          buildDiagramUserPrompt(diagramType.id, context),
          buildDiagramSystemPrompt(diagramType.id),
        )
        const { code, error, title } = await extractWithRepair(diagramType, context, aiContent)
        if (!code) throw new DiagramError(error ?? 'Invalid Mermaid diagram returned.', 502)
        await upsertDiagram(session, projectId, diagramType, {
          definition: code,
          status: 'GENERATED',
          source: 'AI',
          generatedAt: new Date(),
          title: title || diagramType.label,
          description: diagramType.description,
        })
        const idx = results.findIndex((r) => r.id === diagramType.id)
        if (idx >= 0)
          results[idx] = { id: diagramType.id, label: diagramType.label, status: 'GENERATED' }
      } catch {
        await upsertDiagram(session, projectId, diagramType, {
          status: 'FAILED',
          source: 'AI',
          definition: '',
          description: diagramType.description,
        })
      }
    }
  }

  const succeeded = results.filter((r) => r.status === 'GENERATED').length
  return { total, succeeded, failed: results.length - succeeded, results }
}
