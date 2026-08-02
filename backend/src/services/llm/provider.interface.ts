export interface LlmMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LlmResponse {
  content: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface LlmProvider {
  readonly name: string
  generate(messages: LlmMessage[], options?: LlmOptions): Promise<LlmResponse>
}

export interface LlmOptions {
  temperature?: number
  maxTokens?: number
  responseFormat?: 'text' | 'json'
}
