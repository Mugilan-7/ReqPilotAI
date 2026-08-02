import OpenAI from 'openai'
import { env } from '../../config/env'
import type { LlmProvider, LlmMessage, LlmResponse, LlmOptions } from './provider.interface'

export class OpenAIProvider implements LlmProvider {
  readonly name = 'openai'
  private client: OpenAI

  constructor() {
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY })
  }

  async generate(messages: LlmMessage[], options?: LlmOptions): Promise<LlmResponse> {
    const completion = await this.client.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      response_format: options?.responseFormat === 'json' ? { type: 'json_object' } : undefined,
    })

    const choice = completion.choices[0]
    return {
      content: choice?.message?.content ?? '',
      usage: completion.usage
        ? {
            promptTokens: completion.usage.prompt_tokens,
            completionTokens: completion.usage.completion_tokens,
            totalTokens: completion.usage.total_tokens,
          }
        : undefined,
    }
  }
}
