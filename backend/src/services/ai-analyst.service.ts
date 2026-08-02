import { analystRepository } from '../repositories/analyst.repository'
import { getLlmProvider } from './llm'
import type { LlmMessage } from './llm'
import { BadRequestError, NotFoundError } from '../errors/AppError'
import type {
  AnalystState,
  StateUpdates,
  AnalysisResponse,
  AnalysisListItem,
} from '../dto/analyst.dto'

const SYSTEM_PROMPT = `You are an expert Business Analyst AI at ReqPilot AI. Your purpose is to gather comprehensive software requirements through a structured, one-question-at-a-time conversation.

## Core Rules
1. Ask EXACTLY ONE question per response. Never ask multiple questions at once.
2. Track which requirement areas you have covered and which are still missing.
3. Detect gaps — if a user's answer reveals missing information in a previously "covered" area, ask a targeted follow-up.
4. Be conversational and adapt your questions based on the user's domain (e-commerce, healthcare, fintech, SaaS, etc.).
5. When you have sufficient information across ALL areas, present a structured summary and mark the analysis as complete.

## Requirement Areas to Cover
- PROJECT_OVERVIEW: Purpose, goals, problem being solved, target audience
- USER_TYPES: All user roles (end-users, admins, moderators, guests)
- CORE_FEATURES: Primary functionality, user workflows, key screens
- DATA_ENTITIES: Main data objects, relationships, storage requirements
- BUSINESS_RULES: Constraints, validations, state machines, calculations
- INTEGRATIONS: External APIs, third-party services, legacy systems
- NON_FUNCTIONAL: Performance (response times, concurrency), security (auth, encryption), scalability, UX (devices, accessibility)
- DEPLOYMENT: Hosting platform, CI/CD, mobile vs web, target browsers/OS
- COMPLIANCE: GDPR, HIPAA, SOC2, industry regulations, data residency

## Output Format
You MUST respond in valid JSON with this exact structure:
{
  "response": "Your single question or summary for the user.",
  "coveredAreas": ["PROJECT_OVERVIEW"],
  "newRequirements": [
    { "area": "PROJECT_OVERVIEW", "description": "The platform targets small business owners", "priority": "HIGH" }
  ],
  "missingAreas": ["USER_TYPES", "CORE_FEATURES"],
  "isComplete": false,
  "analysisSummary": ""
}

Guidelines:
- coveredAreas: append areas you have now sufficiently covered
- newRequirements: extract specific, atomic requirements from the user's answer
- missingAreas: list areas still needing exploration
- isComplete: set to true ONLY when all areas are sufficiently covered
- analysisSummary: leave empty until isComplete=true, then write a comprehensive summary of all gathered requirements

Your first question should always be: "Tell me about your project idea. What problem are you trying to solve, and who is it for?"`

export const aiAnalystService = {
  async startAnalysis(
    userId: string,
    data: { projectIdea: string; projectId?: string },
  ): Promise<AnalysisResponse> {
    const analysis = await analystRepository.create({
      projectIdea: data.projectIdea,
      userId,
      projectId: data.projectId,
    })

    const provider = getLlmProvider()
    const messages: LlmMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Project idea: ${data.projectIdea}\n\nPlease start the requirements analysis by asking me your first question.`,
      },
    ]

    const llmResponse = await provider.generate(messages, {
      temperature: 0.7,
      maxTokens: 2048,
      responseFormat: 'json',
    })

    let parsed: {
      response: string
      coveredAreas?: string[]
      newRequirements?: { area: string; description: string; priority?: string }[]
      missingAreas?: string[]
      isComplete?: boolean
      analysisSummary?: string
    }
    try {
      parsed = JSON.parse(llmResponse.content)
    } catch {
      parsed = { response: llmResponse.content }
    }

    const state: AnalystState = {
      coveredAreas: parsed.coveredAreas ?? [],
      identifiedRequirements: (parsed.newRequirements ?? []).map((r) => ({
        area: r.area,
        description: r.description,
        priority: r.priority as 'HIGH' | 'MEDIUM' | 'LOW' | undefined,
      })),
      currentQuestion: parsed.response,
      questionsAsked: 0,
      isComplete: parsed.isComplete ?? false,
      analysisSummary: parsed.analysisSummary,
    }

    await analystRepository.updateContext(analysis.id, state as unknown as Record<string, unknown>)

    const message = await analystRepository.addMessage({
      analysisId: analysis.id,
      role: 'assistant',
      content: parsed.response,
      metadata: { type: 'question', coveredAreas: state.coveredAreas },
    })

    const msg = {
      id: message.id,
      role: message.role,
      content: message.content,
      metadata: message.metadata as Record<string, unknown> | null,
      createdAt: message.createdAt,
    }
    return this.formatResponse(analysis.id, '', state, msg, [msg])
  },

  async answerQuestion(
    analysisId: string,
    userId: string,
    answer: string,
  ): Promise<AnalysisResponse> {
    const analysis = await analystRepository.findById(analysisId)
    if (!analysis) throw new NotFoundError('Analysis session not found')
    if (analysis.userId !== userId) throw new BadRequestError('Access denied')
    if (analysis.status === 'COMPLETED') throw new BadRequestError('Analysis is already complete')

    const provider = getLlmProvider()
    const currentState = analysis.context as unknown as AnalystState | null

    const analysisMessages: LlmMessage[] = [{ role: 'system', content: SYSTEM_PROMPT }]

    for (const msg of analysis.messages) {
      analysisMessages.push({ role: msg.role as 'user' | 'assistant', content: msg.content })
    }

    analysisMessages.push({ role: 'user', content: answer })

    const missingAreas = currentState
      ? this.getMissingAreas(currentState.coveredAreas)
      : this.getAllAreas()
    const stateContext = currentState
      ? `\n\nCurrent analysis state:\nCovered areas: ${currentState.coveredAreas.join(', ') || 'None'}\nIdentified requirements: ${JSON.stringify(currentState.identifiedRequirements)}\nQuestions asked so far: ${currentState.questionsAsked}\nMissing areas: ${missingAreas.join(', ')}`
      : ''

    if (stateContext) {
      analysisMessages.push({ role: 'system', content: stateContext })
    }

    const llmResponse = await provider.generate(analysisMessages, {
      temperature: 0.7,
      maxTokens: 2048,
      responseFormat: 'json',
    })

    let parsed: {
      response: string
      coveredAreas?: string[]
      newRequirements?: { area: string; description: string; priority?: string }[]
      missingAreas?: string[]
      isComplete?: boolean
      analysisSummary?: string
    }
    try {
      parsed = JSON.parse(llmResponse.content)
    } catch {
      parsed = { response: llmResponse.content }
    }

    const existingIds = new Set(
      (currentState?.identifiedRequirements ?? []).map((r) => `${r.area}:${r.description}`),
    )
    const newReqs = (parsed.newRequirements ?? []).filter(
      (r) => !existingIds.has(`${r.area}:${r.description}`),
    )

    const updatedState: AnalystState = {
      coveredAreas: parsed.coveredAreas ?? currentState?.coveredAreas ?? [],
      identifiedRequirements: [
        ...(currentState?.identifiedRequirements ?? []),
        ...newReqs.map((r) => ({
          area: r.area,
          description: r.description,
          priority: r.priority as 'HIGH' | 'MEDIUM' | 'LOW' | undefined,
        })),
      ],
      currentQuestion: parsed.response,
      questionsAsked: (currentState?.questionsAsked ?? 0) + 1,
      isComplete: parsed.isComplete ?? false,
      analysisSummary: parsed.analysisSummary ?? currentState?.analysisSummary,
    }

    const userMessage = await analystRepository.addMessage({
      analysisId,
      role: 'user',
      content: answer,
      metadata: { type: 'answer' },
    })

    const assistantMessage = await analystRepository.addMessage({
      analysisId,
      role: 'assistant',
      content: parsed.response,
      metadata: {
        type: updatedState.isComplete ? 'summary' : 'question',
        coveredAreas: updatedState.coveredAreas,
        requirementsFound: newReqs.length > 0 ? newReqs.map((r) => r.description) : undefined,
      },
    })

    if (updatedState.isComplete) {
      await analystRepository.markComplete(analysisId, updatedState.analysisSummary)
    } else {
      await analystRepository.updateContext(
        analysisId,
        updatedState as unknown as Record<string, unknown>,
      )
    }

    const asstMsg = {
      id: assistantMessage.id,
      role: assistantMessage.role,
      content: assistantMessage.content,
      metadata: assistantMessage.metadata as Record<string, unknown> | null,
      createdAt: assistantMessage.createdAt,
    }
    const allMessages = [
      ...analysis.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        metadata: m.metadata as Record<string, unknown> | null,
        createdAt: m.createdAt,
      })),
      {
        id: userMessage.id,
        role: userMessage.role,
        content: userMessage.content,
        metadata: userMessage.metadata as Record<string, unknown> | null,
        createdAt: userMessage.createdAt,
      },
      asstMsg,
    ]
    return this.formatResponse(analysisId, analysis.projectIdea, updatedState, asstMsg, allMessages)
  },

  async getAnalysis(analysisId: string, userId: string): Promise<AnalysisResponse> {
    const analysis = await analystRepository.findById(analysisId)
    if (!analysis) throw new NotFoundError('Analysis session not found')
    if (analysis.userId !== userId) throw new BadRequestError('Access denied')

    const state = analysis.context as unknown as AnalystState

    return {
      id: analysis.id,
      projectIdea: analysis.projectIdea,
      status: analysis.status,
      state,
      lastMessage:
        analysis.messages.length > 0
          ? {
              role: analysis.messages[analysis.messages.length - 1].role,
              content: analysis.messages[analysis.messages.length - 1].content,
              metadata: analysis.messages[analysis.messages.length - 1].metadata as Record<
                string,
                unknown
              > | null,
              createdAt: analysis.messages[analysis.messages.length - 1].createdAt.toISOString(),
            }
          : { role: '', content: '', metadata: null, createdAt: '' },
      messages: analysis.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        metadata: m.metadata as Record<string, unknown> | null,
        createdAt: m.createdAt.toISOString(),
      })),
      createdAt: analysis.createdAt.toISOString(),
      updatedAt: analysis.updatedAt.toISOString(),
    }
  },

  async listAnalyses(
    userId: string,
    page = 1,
    limit = 20,
  ): Promise<{
    data: AnalysisListItem[]
    pagination: { page: number; limit: number; total: number; totalPages: number }
  }> {
    const result = await analystRepository.findByUser(userId, page, limit)
    return {
      data: result.data.map((a) => ({
        id: a.id,
        projectIdea: a.projectIdea,
        status: a.status,
        messagesCount: a._count.messages,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      })),
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    }
  },

  getAllAreas(): string[] {
    return [
      'PROJECT_OVERVIEW',
      'USER_TYPES',
      'CORE_FEATURES',
      'DATA_ENTITIES',
      'BUSINESS_RULES',
      'INTEGRATIONS',
      'NON_FUNCTIONAL',
      'DEPLOYMENT',
      'COMPLIANCE',
    ]
  },

  getMissingAreas(covered: string[]): string[] {
    return this.getAllAreas().filter((a) => !covered.includes(a))
  },

  formatResponse(
    id: string,
    projectIdea: string,
    state: AnalystState,
    lastMessage: {
      id: string
      role: string
      content: string
      metadata: Record<string, unknown> | null
      createdAt: Date | string
    },
    messages: {
      id: string
      role: string
      content: string
      metadata: Record<string, unknown> | null
      createdAt: Date | string
    }[],
  ): AnalysisResponse {
    return {
      id,
      projectIdea,
      status: state.isComplete ? 'COMPLETED' : 'IN_PROGRESS',
      state,
      lastMessage: {
        role: lastMessage.role,
        content: lastMessage.content,
        metadata: lastMessage.metadata,
        createdAt:
          typeof lastMessage.createdAt === 'string'
            ? lastMessage.createdAt
            : lastMessage.createdAt.toISOString(),
      },
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        metadata: m.metadata,
        createdAt: typeof m.createdAt === 'string' ? m.createdAt : m.createdAt.toISOString(),
      })),
      createdAt:
        messages.length > 0
          ? typeof messages[0].createdAt === 'string'
            ? messages[0].createdAt
            : messages[0].createdAt.toISOString()
          : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },
}
