import { prisma } from '@/lib/prisma'
import { callGemini, hasGeminiKey, GeminiApiKeyMissingError, GeminiApiError } from '@/lib/ai/gemini'

const AREAS = [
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

interface IdentifiedRequirement {
  area: string
  description: string
  priority?: 'HIGH' | 'MEDIUM' | 'LOW'
}

export interface AnalystState {
  coveredAreas: string[]
  identifiedRequirements: IdentifiedRequirement[]
  currentQuestion: string
  questionsAsked: number
  isComplete: boolean
  analysisSummary?: string
}

export interface AnalystMessage {
  id: string
  role: string
  content: string
  metadata: Record<string, unknown> | null
  createdAt: string
}

export interface AnalysisResponse {
  id: string
  projectIdea: string
  status: string
  state: AnalystState
  lastMessage: Omit<AnalystMessage, 'id'>
  messages: AnalystMessage[]
  createdAt: string
  updatedAt: string
}

export class AnalystNotFoundError extends Error {
  constructor() {
    super('Analysis session not found')
    this.name = 'AnalystNotFoundError'
  }
}

export class AnalystForbiddenError extends Error {
  constructor() {
    super('Access denied')
    this.name = 'AnalystForbiddenError'
  }
}

export class AnalystCompleteError extends Error {
  constructor() {
    super('Analysis is already complete')
    this.name = 'AnalystCompleteError'
  }
}

interface ParsedGeminiResponse {
  response?: string
  coveredAreas?: string[]
  newRequirements?: IdentifiedRequirement[]
  missingAreas?: string[]
  isComplete?: boolean
  analysisSummary?: string
}

function parseJsonResponse(text: string): ParsedGeminiResponse {
  try {
    return JSON.parse(text) as ParsedGeminiResponse
  } catch {
    return { response: text }
  }
}

function buildSystemPrompt(stateContext?: string): string {
  return stateContext
    ? `${SYSTEM_PROMPT}\n\nCurrent analysis state:\n${stateContext}`
    : SYSTEM_PROMPT
}

function buildConversationPrompt(messages: { role: string; content: string }[]): string {
  return messages.map((m) => `${m.role === 'assistant' ? 'AI' : 'User'}: ${m.content}`).join('\n\n')
}

function getMissingAreas(covered: string[]): string[] {
  return AREAS.filter((a) => !covered.includes(a))
}

function formatMessage(m: {
  id: string
  role: string
  content: string
  metadata: unknown
  createdAt: Date | string
}): AnalystMessage {
  return {
    id: m.id,
    role: m.role,
    content: m.content,
    metadata: (m.metadata as Record<string, unknown> | null) ?? null,
    createdAt: typeof m.createdAt === 'string' ? m.createdAt : m.createdAt.toISOString(),
  }
}

export async function startAnalysis(
  userId: string,
  data: { projectIdea: string; projectId?: string },
): Promise<AnalysisResponse> {
  if (!hasGeminiKey()) {
    const err = new GeminiApiKeyMissingError()
    throw err
  }

  const analysis = await prisma.requirementAnalysis.create({
    data: {
      projectIdea: data.projectIdea,
      userId,
      projectId: data.projectId || null,
      status: 'IN_PROGRESS',
    },
  })

  const prompt = buildConversationPrompt([
    {
      role: 'user',
      content: `Project idea: ${data.projectIdea}\n\nPlease start the requirements analysis by asking me your first question.`,
    },
  ])

  const aiText = await callGemini(prompt, buildSystemPrompt())
  const parsed = parseJsonResponse(aiText)

  const state: AnalystState = {
    coveredAreas: parsed.coveredAreas ?? [],
    identifiedRequirements: (parsed.newRequirements ?? []).map((r) => ({
      area: r.area,
      description: r.description,
      priority: r.priority,
    })),
    currentQuestion:
      parsed.response ||
      'Tell me about your project idea. What problem are you trying to solve, and who is it for?',
    questionsAsked: 0,
    isComplete: parsed.isComplete ?? false,
    analysisSummary: parsed.analysisSummary,
  }

  await prisma.requirementAnalysis.update({
    where: { id: analysis.id },
    data: { context: state as unknown as Record<string, unknown> },
  })

  const message = await prisma.analysisMessage.create({
    data: {
      analysisId: analysis.id,
      role: 'assistant',
      content: state.currentQuestion,
      metadata: { type: 'question', coveredAreas: state.coveredAreas },
    },
  })

  return formatResponse(analysis.id, '', state, formatMessage(message), [formatMessage(message)])
}

export async function answerQuestion(
  analysisId: string,
  userId: string,
  answer: string,
): Promise<AnalysisResponse> {
  if (!hasGeminiKey()) {
    throw new GeminiApiKeyMissingError()
  }

  const analysis = await prisma.requirementAnalysis.findUnique({
    where: { id: analysisId },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  })

  if (!analysis) throw new AnalystNotFoundError()
  if (analysis.userId !== userId) throw new AnalystForbiddenError()
  if (analysis.status === 'COMPLETED') throw new AnalystCompleteError()

  const currentState = analysis.context as unknown as AnalystState | null

  const history: { role: 'user' | 'assistant'; content: string }[] = analysis.messages.map(
    (m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }),
  )
  history.push({ role: 'user', content: answer })

  const missingAreas = currentState ? getMissingAreas(currentState.coveredAreas) : AREAS
  const stateContext = currentState
    ? `Covered areas: ${currentState.coveredAreas.join(', ') || 'None'}\nIdentified requirements: ${JSON.stringify(currentState.identifiedRequirements)}\nQuestions asked so far: ${currentState.questionsAsked}\nMissing areas: ${missingAreas.join(', ')}`
    : ''

  const prompt = buildConversationPrompt(history)
  const aiText = await callGemini(prompt, buildSystemPrompt(stateContext))
  const parsed = parseJsonResponse(aiText)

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
        priority: r.priority,
      })),
    ],
    currentQuestion: parsed.response || '',
    questionsAsked: (currentState?.questionsAsked ?? 0) + 1,
    isComplete: parsed.isComplete ?? false,
    analysisSummary: parsed.analysisSummary ?? currentState?.analysisSummary,
  }

  await prisma.analysisMessage.create({
    data: {
      analysisId,
      role: 'user',
      content: answer,
      metadata: { type: 'answer' },
    },
  })

  const assistantMessage = await prisma.analysisMessage.create({
    data: {
      analysisId,
      role: 'assistant',
      content: updatedState.currentQuestion,
      metadata: {
        type: updatedState.isComplete ? 'summary' : 'question',
        coveredAreas: updatedState.coveredAreas,
        requirementsFound: newReqs.length > 0 ? newReqs.map((r) => r.description) : undefined,
      },
    },
  })

  if (updatedState.isComplete) {
    await prisma.requirementAnalysis.update({
      where: { id: analysisId },
      data: {
        status: 'COMPLETED',
        context: updatedState as unknown as Record<string, unknown>,
        analysisSummary: updatedState.analysisSummary || null,
      },
    })
  } else {
    await prisma.requirementAnalysis.update({
      where: { id: analysisId },
      data: { context: updatedState as unknown as Record<string, unknown> },
    })
  }

  const allMessages = [
    ...analysis.messages.map(
      (m: {
        id: string
        role: string
        content: string
        metadata: unknown
        createdAt: Date | string
      }) => formatMessage(m),
    ),
    formatMessage({
      id: 'temp-user',
      role: 'user',
      content: answer,
      metadata: { type: 'answer' },
      createdAt: new Date(),
    }),
    formatMessage(assistantMessage),
  ]

  return formatResponse(
    analysisId,
    analysis.projectIdea,
    updatedState,
    formatMessage(assistantMessage),
    allMessages,
  )
}

export async function getAnalysis(analysisId: string, userId: string): Promise<AnalysisResponse> {
  const analysis = await prisma.requirementAnalysis.findUnique({
    where: { id: analysisId },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  })

  if (!analysis) throw new AnalystNotFoundError()
  if (analysis.userId !== userId) throw new AnalystForbiddenError()

  const state = (analysis.context as unknown as AnalystState | null) ?? {
    coveredAreas: [] as string[],
    identifiedRequirements: [] as IdentifiedRequirement[],
    currentQuestion: '',
    questionsAsked: 0,
    isComplete: analysis.status === 'COMPLETED',
    analysisSummary: analysis.analysisSummary || undefined,
  }

  const messages = analysis.messages.map(
    (m: {
      id: string
      role: string
      content: string
      metadata: unknown
      createdAt: Date | string
    }) => formatMessage(m),
  )
  const last = messages[messages.length - 1]

  return {
    id: analysis.id,
    projectIdea: analysis.projectIdea,
    status: analysis.status,
    state,
    lastMessage: last
      ? {
          role: last.role,
          content: last.content,
          metadata: last.metadata,
          createdAt: last.createdAt,
        }
      : { role: '', content: '', metadata: null, createdAt: '' },
    messages,
    createdAt: analysis.createdAt.toISOString(),
    updatedAt: analysis.updatedAt.toISOString(),
  }
}

export async function listAnalyses(
  userId: string,
  page = 1,
  limit = 20,
): Promise<{
  data: unknown[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}> {
  const skip = (page - 1) * limit
  const [items, total] = await Promise.all([
    prisma.requirementAnalysis.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
      include: { _count: { select: { messages: true } } },
    }),
    prisma.requirementAnalysis.count({ where: { userId } }),
  ])

  return {
    data: items.map(
      (a: {
        id: string
        projectIdea: string
        status: string
        _count: { messages: number }
        createdAt: Date
        updatedAt: Date
      }) => ({
        id: a.id,
        projectIdea: a.projectIdea,
        status: a.status,
        messagesCount: a._count.messages,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      }),
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  }
}

function formatResponse(
  id: string,
  projectIdea: string,
  state: AnalystState,
  lastMessage: AnalystMessage,
  messages: AnalystMessage[],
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
      createdAt: lastMessage.createdAt,
    },
    messages,
    createdAt: messages.length > 0 ? messages[0].createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export { GeminiApiKeyMissingError, GeminiApiError }
