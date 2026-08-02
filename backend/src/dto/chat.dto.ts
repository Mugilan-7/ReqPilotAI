export interface CreateConversationDto {
  title: string
  projectId?: string | null
}

export interface SendMessageDto {
  content: string
  role?: 'user' | 'assistant' | 'system'
}

export interface GenerateAiMessageDto {
  content: string
  conversationId?: string | null
}

export interface ConversationResponse {
  id: string
  title: string
  userId: string
  projectId: string | null
  createdAt: string
  updatedAt: string
  user?: {
    id: string
    name: string | null
    email: string
  }
  project?: {
    id: string
    name: string
  } | null
  messages?: MessageResponse[]
  _count?: {
    messages: number
  }
}

export interface MessageResponse {
  id: string
  role: string
  content: string
  conversationId: string
  createdAt: string
}
