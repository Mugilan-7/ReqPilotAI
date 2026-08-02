import { env } from '../../config/env'
import type { LlmProvider } from './provider.interface'
import { OpenAIProvider } from './openai.provider'
import { GeminiProvider } from './gemini.provider'

const providers: Record<string, () => LlmProvider> = {
  openai: () => new OpenAIProvider(),
  gemini: () => new GeminiProvider(),
}

let cachedProvider: LlmProvider | null = null

export function getLlmProvider(): LlmProvider {
  if (!cachedProvider) {
    const factory = providers[env.LLM_PROVIDER]
    if (!factory) {
      throw new Error(
        `Unknown LLM provider "${env.LLM_PROVIDER}". Use one of: ${Object.keys(providers).join(', ')}`,
      )
    }
    cachedProvider = factory()
  }
  return cachedProvider
}

export type { LlmProvider, LlmMessage, LlmResponse, LlmOptions } from './provider.interface'
