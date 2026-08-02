import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { allPrompts } from '@/lib/prompts'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'
import { getProjectAccess } from '@/lib/membership'

async function buildProjectContext(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      requirements: { select: { title: true, description: true, type: true, status: true } },
    },
  })
  if (!project) throw new Error('Project not found')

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

    const { projectId } = (await req.json()) as { projectId: string }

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

    const results: { id: string; label: string; status: string; error?: string }[] = []

    for (const prompt of allPrompts) {
      try {
        // Set status to GENERATING
        await upsertDocument(session, projectId, prompt.id, prompt.label, {
          status: 'GENERATING',
          source: 'AI',
          content: '',
        })

        const aiContent = await callGemini(prompt.userPrompt(context), prompt.systemPrompt(context))

        await upsertDocument(session, projectId, prompt.id, prompt.label, {
          content: aiContent,
          status: aiContent ? 'GENERATED' : 'FAILED',
          source: 'AI',
          generatedAt: new Date(),
          title: prompt.label,
        })

        results.push({ id: prompt.id, label: prompt.label, status: 'GENERATED' })
      } catch (err) {
        // Mark this type as FAILED and continue
        await upsertDocument(session, projectId, prompt.id, prompt.label, {
          status: 'FAILED',
          source: 'AI',
          content: '',
        })
        results.push({
          id: prompt.id,
          label: prompt.label,
          status: 'FAILED',
          error: geminiErrorResponse(err)?.message ?? 'Generation failed',
        })
      }
    }

    return Response.json({ success: true, data: results })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json(
      { success: false, error: `Failed to generate documents: ${message}` },
      { status: 500 },
    )
  }
}
