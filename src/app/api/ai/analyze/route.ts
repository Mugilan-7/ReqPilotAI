import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'
import { buildUserPrompt, parseAiResponse, type AnalyzeInput } from '@/lib/ai/analyze-prompt'
import { createProjectWithOwner, getProjectAccess, isValidId } from '@/lib/membership'

const SYSTEM_PROMPT = `You are a Senior Business Analyst and Software Architect.
Your task is to analyze a project description and produce a complete Software Requirements Specification (SRS).
Always return ONLY valid JSON. No markdown, no explanation, no code fences.`

export async function POST(req: NextRequest) {
  try {
    let session
    try {
      session = await requireAuth()
    } catch {
      return Response.json({ success: false, error: 'Please log in to continue' }, { status: 401 })
    }

    if (!hasGeminiKey()) {
      return Response.json(
        { success: false, error: 'Gemini API is not configured.' },
        { status: 503 },
      )
    }

    let body: Record<string, unknown>
    try {
      body = await req.json()
    } catch {
      return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 })
    }

    const {
      projectTitle,
      projectDescription,
      domain,
      targetUsers,
      platform,
      language,
      features,
      projectId,
    } = body as AnalyzeInput & Record<string, unknown>

    if (!projectTitle || typeof projectTitle !== 'string' || projectTitle.trim().length === 0) {
      return Response.json({ success: false, error: 'Project title is required' }, { status: 400 })
    }
    if (
      !projectDescription ||
      typeof projectDescription !== 'string' ||
      projectDescription.trim().length < 10
    ) {
      return Response.json(
        { success: false, error: 'Project description must be at least 10 characters' },
        { status: 400 },
      )
    }

    if (projectId != null && projectId !== '') {
      if (typeof projectId !== 'string' || !isValidId(projectId)) {
        return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
      }
    }

    const prompt = buildUserPrompt({
      projectTitle: projectTitle.trim(),
      projectDescription: projectDescription.trim(),
      domain: typeof domain === 'string' ? domain.trim() : undefined,
      targetUsers: typeof targetUsers === 'string' ? targetUsers.trim() : undefined,
      platform: typeof platform === 'string' ? platform.trim() : undefined,
      language: typeof language === 'string' ? language.trim() : undefined,
      features: typeof features === 'string' ? features.trim() : undefined,
    })

    let aiText: string
    try {
      aiText = await callGemini(prompt, SYSTEM_PROMPT)
    } catch (err) {
      const geminiErr = geminiErrorResponse(err)
      if (geminiErr)
        return Response.json(
          { success: false, error: geminiErr.message },
          { status: geminiErr.status },
        )
      return Response.json(
        {
          success: false,
          error: 'AI service is temporarily unavailable. Please try again shortly.',
        },
        { status: 502 },
      )
    }

    let analysis: ReturnType<typeof parseAiResponse>
    try {
      analysis = parseAiResponse(aiText)
    } catch {
      return Response.json(
        { success: false, error: 'Gemini returned an invalid requirements response.' },
        { status: 502 },
      )
    }

    let targetProjectId: string
    const createdProjectName = analysis.projectTitle || projectTitle.trim()
    try {
      if (projectId) {
        const access = await getProjectAccess(projectId, session.userId)
        if (!access) {
          return Response.json(
            { success: false, error: 'You do not have access to this project' },
            { status: 403 },
          )
        }
        const existing = await prisma.project.findFirst({
          where: { id: projectId },
          select: { id: true, name: true },
        })
        if (!existing) {
          return Response.json({ success: false, error: 'Project not found' }, { status: 404 })
        }
        targetProjectId = existing.id
      } else {
        const org = await prisma.organization.findFirst({ where: { slug: 'default' } })
        if (!org) {
          return Response.json(
            { success: false, error: 'No organization found. Contact support.' },
            { status: 500 },
          )
        }

        const created = await createProjectWithOwner(
          {
            name: createdProjectName,
            description: analysis.summary || projectDescription.trim(),
          },
          session.userId,
          session.organizationId || org.id,
        )
        targetProjectId = created.id
      }

      if (analysis.summary) {
        await prisma.specification.create({
          data: { projectId: targetProjectId, summary: analysis.summary },
        })
      }

      for (const fr of analysis.functionalRequirements || []) {
        await prisma.requirement.create({
          data: {
            title: fr.title,
            description: fr.description || '',
            type: 'FUNCTIONAL',
            status: 'DRAFT',
            priority: (fr.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') || 'MEDIUM',
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const nfr of analysis.nonFunctionalRequirements || []) {
        await prisma.requirement.create({
          data: {
            title: nfr.title,
            description: nfr.description || '',
            type: 'NON_FUNCTIONAL',
            status: 'DRAFT',
            priority: (nfr.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') || 'MEDIUM',
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const us of analysis.userStories || []) {
        await prisma.userStory.create({
          data: {
            title: us.title,
            description: us.description || null,
            priority: us.priority || null,
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const ac of analysis.acceptanceCriteria || []) {
        await prisma.acceptanceCriterion.create({
          data: {
            description: ac.description,
            userStoryId: null,
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const de of analysis.databaseEntities || []) {
        await prisma.databaseEntity.create({
          data: {
            name: de.name,
            description: de.description || null,
            fields: de.fields || null,
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const api of analysis.apiEndpoints || []) {
        await prisma.aPIEndpoint.create({
          data: {
            method: api.method,
            path: api.path,
            description: api.description || null,
            requestBody: api.requestBody || null,
            responseBody: api.responseBody || null,
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const risk of analysis.risks || []) {
        await prisma.risk.create({
          data: {
            title: risk.title,
            description: risk.description || null,
            severity: risk.severity || null,
            mitigation: risk.mitigation || null,
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }

      for (const fe of analysis.futureEnhancements || []) {
        await prisma.futureEnhancement.create({
          data: {
            title: fe.title,
            description: fe.description || null,
            priority: fe.priority || null,
            projectId: targetProjectId,
            createdById: session.userId,
          },
        })
      }
    } catch (err) {
      console.error('[AI_ANALYZE] DB save failed:', err)
      return Response.json(
        { success: false, error: 'Project save failed. Please try again.' },
        { status: 500 },
      )
    }

    return Response.json({
      success: true,
      projectId: targetProjectId,
      redirect: `/requirements/${targetProjectId}`,
    })
  } catch (err) {
    console.error('[AI_ANALYZE] Unexpected error:', err)
    return Response.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 },
    )
  }
}
