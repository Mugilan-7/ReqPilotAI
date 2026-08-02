import { prisma } from '@/lib/prisma'
import { getProjectAccess } from '@/lib/membership'
import { buildProjectAIContext } from '@/lib/ai/context'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'
import {
  SPECIFICATION_TYPES,
  getPromptForSpecification,
  type SpecificationType,
} from '@/lib/specifications/registry'

export interface SessionScope {
  organizationId?: string | null
  userId: string
}

export type SpecStatus = 'GENERATING' | 'GENERATED' | 'FAILED' | 'DRAFT'

export interface SpecificationRecord {
  id: string
  projectId: string | null
  type: string
  title: string
  content: string
  status: SpecStatus | string
  source?: string | null
  generatedAt?: Date | null
  organizationId?: string | null
  createdById?: string | null
  createdAt: Date
  updatedAt: Date
}

export class SpecificationError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'SpecificationError'
    this.status = status
  }
}

async function findExisting(
  session: SessionScope,
  projectId: string,
  type: string,
): Promise<SpecificationRecord | null> {
  const doc = await prisma.document.findFirst({
    where: { projectId, type, organizationId: session.organizationId ?? undefined },
  })
  return (doc as SpecificationRecord | null) ?? null
}

async function upsertSpecification(
  session: SessionScope,
  projectId: string,
  specType: SpecificationType,
  data: Record<string, unknown>,
): Promise<SpecificationRecord> {
  const existing = await findExisting(session, projectId, specType.id)
  if (existing) {
    return (await prisma.document.update({
      where: { id: existing.id },
      data,
    })) as SpecificationRecord
  }
  return (await prisma.document.create({
    data: {
      title: (data.title as string) || specType.title,
      type: specType.id,
      content: (data.content as string) || '',
      status: (data.status as string) || 'GENERATING',
      source: (data.source as string) || 'AI',
      organizationId: session.organizationId ?? undefined,
      createdById: session.userId,
      projectId,
      ...data,
    },
  })) as SpecificationRecord
}

export interface SpecificationListResult {
  documents: SpecificationRecord[]
  counts: {
    total: number
    stored: number
    aiGenerated: number
    generating: number
    failed: number
  }
}

export async function listSpecifications(
  session: SessionScope,
  projectId?: string,
): Promise<SpecificationListResult> {
  const where: Record<string, unknown> = {
    organizationId: session.organizationId ?? undefined,
  }
  if (projectId) {
    const access = await getProjectAccess(projectId, session.userId)
    if (!access) throw new SpecificationError('You do not have access to this project', 403)
    where.projectId = projectId
  }

  const documents = (await prisma.document.findMany({
    where,
    orderBy: [{ type: 'asc' }],
  })) as SpecificationRecord[]

  const stored = documents.length
  const aiGenerated = documents.filter((d) => d.source === 'AI' && d.status === 'GENERATED').length
  const generating = documents.filter((d) => d.status === 'GENERATING').length
  const failed = documents.filter((d) => d.status === 'FAILED').length

  return {
    documents,
    counts: { total: SPECIFICATION_TYPES.length, stored, aiGenerated, generating, failed },
  }
}

export async function getSpecification(
  session: SessionScope,
  id: string,
): Promise<SpecificationRecord> {
  const doc = (await prisma.document.findUnique({ where: { id } })) as SpecificationRecord | null
  if (!doc) throw new SpecificationError('Specification not found', 404)
  if (doc.organizationId && doc.organizationId !== session.organizationId) {
    throw new SpecificationError('Not authorized', 403)
  }
  if (doc.projectId) {
    const access = await getProjectAccess(doc.projectId, session.userId)
    if (!access) throw new SpecificationError('Not authorized', 403)
  }
  return doc
}

export async function generateSpecification(
  session: SessionScope,
  projectId: string,
  type: string,
): Promise<SpecificationRecord> {
  const specType = SPECIFICATION_TYPES.find((t) => t.id === type)
  if (!specType) throw new SpecificationError(`Unknown specification type: ${type}`, 400)
  if (!projectId) throw new SpecificationError('projectId is required', 400)

  const project = await prisma.project.findFirst({
    where: { id: projectId, organizationId: session.organizationId ?? undefined },
  })
  if (!project) throw new SpecificationError('Project not found', 404)

  const access = await getProjectAccess(projectId, session.userId)
  if (!access) throw new SpecificationError('You do not have access to this project', 403)

  if (!hasGeminiKey()) {
    throw new SpecificationError('AI service is not configured.', 503)
  }

  const prompt = getPromptForSpecification(type)
  if (!prompt) throw new SpecificationError(`No prompt template for type: ${type}`, 400)

  const context = await buildProjectAIContext(projectId, session.userId)

  await upsertSpecification(session, projectId, specType, {
    status: 'GENERATING',
    source: 'AI',
    content: '',
  })

  let aiContent: string
  try {
    aiContent = await callGemini(prompt.userPrompt(context), prompt.systemPrompt(context))
  } catch (err) {
    await upsertSpecification(session, projectId, specType, {
      status: 'FAILED',
      source: 'AI',
      content: '',
    })
    const geminiErr = geminiErrorResponse(err)
    throw new SpecificationError(
      geminiErr?.message ?? 'AI generation failed',
      geminiErr?.status ?? 500,
    )
  }

  if (!aiContent) {
    aiContent = '# Specification\n\nAI returned an empty response. Please try again.\n'
  }

  return upsertSpecification(session, projectId, specType, {
    content: aiContent,
    status: 'GENERATED',
    source: 'AI',
    generatedAt: new Date(),
    title: specType.title,
  })
}

export interface GenerateAllResult {
  total: number
  succeeded: number
  failed: number
  results: { id: string; label: string; status: string; error?: string }[]
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let cursor = 0
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++
      results[index] = await fn(items[index], index)
    }
  })
  await Promise.all(workers)
  return results
}

export async function generateAllSpecifications(
  session: SessionScope,
  projectId: string,
  options: {
    concurrency?: number
    onProgress?: (done: number, total: number, current: SpecificationType) => void
    retryFailed?: boolean
  } = {},
): Promise<GenerateAllResult> {
  const concurrency = Math.max(1, Math.min(options.concurrency ?? 3, 5))

  const project = await prisma.project.findFirst({
    where: { id: projectId, organizationId: session.organizationId ?? undefined },
  })
  if (!project) throw new SpecificationError('Project not found', 404)
  const access = await getProjectAccess(projectId, session.userId)
  if (!access) throw new SpecificationError('You do not have access to this project', 403)
  if (!hasGeminiKey()) throw new SpecificationError('AI service is not configured.', 503)

  const context = await buildProjectAIContext(projectId, session.userId)

  const results: GenerateAllResult['results'] = []
  let done = 0
  const total = SPECIFICATION_TYPES.length

  const generateOne = async (specType: SpecificationType) => {
    const prompt = getPromptForSpecification(specType.id)
    if (!prompt) {
      results.push({
        id: specType.id,
        label: specType.title,
        status: 'FAILED',
        error: 'No prompt template',
      })
      done++
      options.onProgress?.(done, total, specType)
      return
    }

    try {
      await upsertSpecification(session, projectId, specType, {
        status: 'GENERATING',
        source: 'AI',
        content: '',
      })
      const aiContent = await callGemini(prompt.userPrompt(context), prompt.systemPrompt(context))
      await upsertSpecification(session, projectId, specType, {
        content: aiContent || '',
        status: aiContent ? 'GENERATED' : 'FAILED',
        source: 'AI',
        generatedAt: new Date(),
        title: specType.title,
      })
      results.push({ id: specType.id, label: specType.title, status: 'GENERATED' })
    } catch (err) {
      await upsertSpecification(session, projectId, specType, {
        status: 'FAILED',
        source: 'AI',
        content: '',
      })
      results.push({
        id: specType.id,
        label: specType.title,
        status: 'FAILED',
        error: geminiErrorResponse(err)?.message ?? 'Generation failed',
      })
    }
    done++
    options.onProgress?.(done, total, specType)
  }

  await mapWithConcurrency(SPECIFICATION_TYPES, concurrency, generateOne)

  const failed = results.filter((r) => r.status === 'FAILED')

  if (options.retryFailed && failed.length > 0) {
    const retryTypes = failed
      .map((f) => SPECIFICATION_TYPES.find((t) => t.id === f.id))
      .filter((t): t is SpecificationType => !!t)
    for (const specType of retryTypes) {
      try {
        const prompt = getPromptForSpecification(specType.id)!
        await upsertSpecification(session, projectId, specType, {
          status: 'GENERATING',
          source: 'AI',
          content: '',
        })
        const aiContent = await callGemini(prompt.userPrompt(context), prompt.systemPrompt(context))
        await upsertSpecification(session, projectId, specType, {
          content: aiContent || '',
          status: aiContent ? 'GENERATED' : 'FAILED',
          source: 'AI',
          generatedAt: new Date(),
          title: specType.title,
        })
        const idx = results.findIndex((r) => r.id === specType.id)
        if (idx >= 0) results[idx] = { id: specType.id, label: specType.title, status: 'GENERATED' }
      } catch {
        await upsertSpecification(session, projectId, specType, {
          status: 'FAILED',
          source: 'AI',
          content: '',
        })
      }
      done++
      options.onProgress?.(done, total, specType)
    }
  }

  const succeeded = results.filter((r) => r.status === 'GENERATED').length
  return { total, succeeded, failed: results.length - succeeded, results }
}
