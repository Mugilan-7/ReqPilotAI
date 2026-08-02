export interface StartAnalysisDto {
  projectIdea: string
  projectId?: string
}

export interface AnswerQuestionDto {
  answer: string
}

export interface AnalystState {
  coveredAreas: string[]
  identifiedRequirements: IdentifiedRequirement[]
  currentQuestion: string
  questionsAsked: number
  isComplete: boolean
  analysisSummary?: string
}

export interface StateUpdates {
  coveredAreas?: string[]
  newRequirements?: IdentifiedRequirement[]
  missingAreas?: string[]
  isComplete?: boolean
  analysisSummary?: string
}

export interface IdentifiedRequirement {
  area: string
  description: string
  priority?: 'HIGH' | 'MEDIUM' | 'LOW'
}

export interface AnalysisResponse {
  id: string
  projectIdea: string
  status: string
  state: AnalystState
  lastMessage: {
    role: string
    content: string
    metadata: Record<string, unknown> | null
    createdAt: string
  }
  messages: {
    id: string
    role: string
    content: string
    metadata: Record<string, unknown> | null
    createdAt: string
  }[]
  createdAt: string
  updatedAt: string
}

export interface AnalysisListItem {
  id: string
  projectIdea: string
  status: string
  messagesCount: number
  createdAt: string
  updatedAt: string
}
