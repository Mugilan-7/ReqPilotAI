import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { allPrompts, type ProjectContext } from '@/lib/prompts'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'
import { getProjectAccess } from '@/lib/membership'

async function buildProjectContext(projectId: string): Promise<ProjectContext> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      requirements: { select: { title: true, description: true, type: true, status: true } },
    },
  })

  if (!project) {
    throw new Error('Project not found')
  }

  const reqText = project.requirements
    .map(
      (r: { type: string; title: string; description?: string | null }) =>
        `[${r.type}] ${r.title}${r.description ? `: ${r.description}` : ''}`,
    )
    .join('\n')

  return {
    name: project.name,
    description: project.description || '',
    requirements: reqText || 'No requirements defined yet.',
  }
}

async function upsertDocument(
  session: { organizationId?: string | null; userId: string },
  projectId: string,
  type: string,
  title: string,
  data: Record<string, unknown>,
) {
  const existing = await prisma.document.findFirst({
    where: { projectId, type, organizationId: session.organizationId! },
  })
  if (existing) {
    return prisma.document.update({ where: { id: existing.id }, data })
  }
  return prisma.document.create({
    data: {
      title,
      type,
      content: (data.content as string) || '',
      organizationId: session.organizationId!,
      createdById: session.userId,
      projectId,
      ...data,
    },
  })
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    const { documentType, projectId } = (await req.json()) as {
      documentType: string
      projectId: string
    }

    const prompt = allPrompts.find((p) => p.id === documentType)
    if (!prompt) {
      return Response.json(
        { success: false, error: `Unknown document type: ${documentType}` },
        { status: 400 },
      )
    }

    if (!projectId) {
      return Response.json({ success: false, error: 'projectId is required' }, { status: 400 })
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, organizationId: session.organizationId! },
    })
    if (!project) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
    }

    const access = await getProjectAccess(projectId, session.userId)
    if (!access) {
      return Response.json(
        { success: false, error: 'You do not have access to this project' },
        { status: 403 },
      )
    }

    if (!hasGeminiKey()) {
      return Response.json(
        { success: false, error: 'AI service is not configured.' },
        { status: 503 },
      )
    }

    const context = await buildProjectContext(projectId)

    // Set status to GENERATING
    await upsertDocument(session, projectId, documentType, prompt.label, {
      status: 'GENERATING',
      source: 'AI',
      content: '',
    })

    let aiContent: string

    try {
      aiContent = await callGemini(prompt.userPrompt(context), prompt.systemPrompt(context))
    } catch (err) {
      // AI generation failed — mark as FAILED in DB
      await upsertDocument(session, projectId, documentType, prompt.label, {
        status: 'FAILED',
        source: 'AI',
      })
      const geminiErr = geminiErrorResponse(err)
      if (geminiErr)
        return Response.json(
          { success: false, error: geminiErr.message },
          { status: geminiErr.status },
        )
      return Response.json({ success: false, error: 'AI generation failed' }, { status: 500 })
    }

    if (!aiContent) {
      aiContent = '# Specification\n\nAI returned an empty response. Please try again.\n'
    }

    const saved = await upsertDocument(session, projectId, documentType, prompt.label, {
      content: aiContent,
      status: 'GENERATED',
      source: 'AI',
      generatedAt: new Date(),
      title: prompt.label,
    })

    return Response.json({ success: true, data: saved })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json(
      { success: false, error: `Failed to generate document: ${message}` },
      { status: 500 },
    )
  }
}
