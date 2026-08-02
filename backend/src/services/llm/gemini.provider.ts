import type { LlmProvider, LlmMessage, LlmResponse, LlmOptions } from './provider.interface'

export class GeminiProvider implements LlmProvider {
  readonly name = 'gemini'

  constructor() {
    // TODO: Initialize Google AI client when Gemini support is added
    // const { GoogleGenerativeAI } = await import('@google/generative-ai')
    // this.client = new GoogleGenerativeAI(env.GEMINI_API_KEY)
  }

  async generate(_messages: LlmMessage[], _options?: LlmOptions): Promise<LlmResponse> {
    throw new Error(
      'Gemini provider is not yet implemented. Set LLM_PROVIDER=openai in your .env file.',
    )
  }
}
