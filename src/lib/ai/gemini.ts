export const GEMINI_DEFAULT_MODEL = 'gemini-3.5-flash'

const MAX_ATTEMPTS = 4
const RETRY_BASE_MS = 1000
const REQUEST_TIMEOUT_MS = 60000

function getApiKey(): string {
  return process.env.GEMINI_API_KEY || ''
}

function getModel(): string {
  return process.env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL
}

export function hasGeminiKey(): boolean {
  return getApiKey().length > 0
}

export function getGeminiModel(): string {
  return getModel()
}

export class GeminiApiKeyMissingError extends Error {
  readonly userMessage = 'Gemini API is not configured.'

  constructor() {
    super('GEMINI_API_KEY')
    this.name = 'GeminiApiKeyMissingError'
  }
}

export type GeminiErrorKind =
  | 'auth'
  | 'permission'
  | 'model'
  | 'quota'
  | 'unavailable'
  | 'invalid_request'
  | 'network'
  | 'empty'
  | 'unknown'

export class GeminiApiError extends Error {
  readonly httpStatus: number
  readonly googleStatus?: string
  readonly googleCode?: number
  readonly retryable: boolean
  readonly kind: GeminiErrorKind
  readonly userMessage: string

  constructor(
    message: string,
    options: {
      httpStatus: number
      googleStatus?: string
      googleCode?: number
      retryable: boolean
      kind: GeminiErrorKind
      userMessage: string
    },
  ) {
    super(message)
    this.name = 'GeminiApiError'
    this.httpStatus = options.httpStatus
    this.googleStatus = options.googleStatus
    this.googleCode = options.googleCode
    this.retryable = options.retryable
    this.kind = options.kind
    this.userMessage = options.userMessage
  }
}

function classifyError(
  httpStatus: number,
  googleStatus?: string,
): { retryable: boolean; kind: GeminiErrorKind; userMessage: string } {
  if (httpStatus === 401 || googleStatus === 'UNAUTHENTICATED') {
    return {
      retryable: false,
      kind: 'auth',
      userMessage: 'Gemini authentication failed. Check the configured API key.',
    }
  }
  if (httpStatus === 403 || googleStatus === 'PERMISSION_DENIED') {
    return {
      retryable: false,
      kind: 'permission',
      userMessage: 'Gemini API access is not permitted for the configured project.',
    }
  }
  if (httpStatus === 404 || googleStatus === 'NOT_FOUND') {
    return {
      retryable: false,
      kind: 'model',
      userMessage: 'The configured Gemini model is unavailable.',
    }
  }
  if (httpStatus === 400 || googleStatus === 'INVALID_ARGUMENT') {
    return {
      retryable: false,
      kind: 'invalid_request',
      userMessage: 'Gemini could not process the request.',
    }
  }
  if (httpStatus === 429 || googleStatus === 'RESOURCE_EXHAUSTED') {
    return {
      retryable: true,
      kind: 'quota',
      userMessage: 'Gemini usage limit reached. Please try again later.',
    }
  }
  if (httpStatus >= 500) {
    return {
      retryable: true,
      kind: 'unavailable',
      userMessage: 'Gemini is temporarily unavailable. Please try again shortly.',
    }
  }
  return {
    retryable: false,
    kind: 'unknown',
    userMessage: 'Gemini is temporarily unavailable. Please try again shortly.',
  }
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}...` : text
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function attemptCall(
  url: string,
  headers: Record<string, string>,
  body: string,
  model: string,
): Promise<string> {
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return Promise.reject(
      new GeminiApiError(`Gemini network error: ${truncate(message, 300)}`, {
        httpStatus: 0,
        retryable: true,
        kind: 'network',
        userMessage: 'Gemini is temporarily unavailable. Please try again shortly.',
      }),
    )
  }

  if (!res.ok) {
    let parsed: { error?: { code?: number; status?: string; message?: string } } | null = null
    try {
      parsed = (await res.json()) as {
        error?: { code?: number; status?: string; message?: string }
      }
    } catch {
      parsed = null
    }
    const googleStatus = parsed?.error?.status
    const googleCode = parsed?.error?.code
    const googleMessage =
      typeof parsed?.error?.message === 'string' ? parsed.error.message : res.statusText
    const cls = classifyError(res.status, googleStatus)
    console.error(
      `[GEMINI] request failed: http=${res.status} status=${googleStatus || 'n/a'} code=${googleCode ?? 'n/a'} kind=${cls.kind} model=${model} msg=${truncate(googleMessage, 300)}`,
    )
    return Promise.reject(
      new GeminiApiError(`Gemini API returned ${res.status}: ${truncate(googleMessage, 500)}`, {
        httpStatus: res.status,
        googleStatus,
        googleCode,
        retryable: cls.retryable,
        kind: cls.kind,
        userMessage: cls.userMessage,
      }),
    )
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[]
  }
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    const finishReason = data?.candidates?.[0]?.finishReason
    console.error(
      `[GEMINI] empty response (finishReason: ${finishReason || 'unknown'}) model=${model}`,
    )
    return Promise.reject(
      new GeminiApiError(
        `Gemini returned no content (finishReason: ${finishReason || 'unknown'})`,
        {
          httpStatus: res.status,
          retryable: false,
          kind: 'empty',
          userMessage: 'Gemini returned an empty response. Please try again.',
        },
      ),
    )
  }

  return text
}

export async function callGemini(prompt: string, systemPrompt?: string): Promise<string> {
  const apiKey = getApiKey()
  if (!apiKey) {
    throw new GeminiApiKeyMissingError()
  }

  const model = getModel()
  const contents: { role: string; parts: { text: string }[] }[] = []
  if (systemPrompt) {
    contents.push({ role: 'user', parts: [{ text: systemPrompt }] })
    contents.push({ role: 'model', parts: [{ text: 'Understood.' }] })
  }
  contents.push({ role: 'user', parts: [{ text: prompt }] })

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
  const headers = { 'Content-Type': 'application/json' }
  const body = JSON.stringify({
    contents,
    generationConfig: {
      temperature: 0.2,
      topP: 0.8,
      maxOutputTokens: 8192,
    },
  })

  let lastError: unknown = null
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await attemptCall(url, headers, body, model)
    } catch (err) {
      lastError = err
      const retryable = err instanceof GeminiApiError ? err.retryable : true
      if (!retryable || attempt >= MAX_ATTEMPTS) break
      const waitMs = RETRY_BASE_MS * Math.pow(2, attempt - 1) + Math.random() * 400
      console.error(
        `[GEMINI] retrying in ${Math.round(waitMs)}ms (attempt ${attempt}/${MAX_ATTEMPTS}) model=${model}`,
      )
      await sleep(waitMs)
    }
  }

  throw lastError
}

export function geminiErrorResponse(err: unknown): { message: string; status: number } | null {
  if (err instanceof GeminiApiKeyMissingError) {
    return { message: err.userMessage, status: 503 }
  }
  if (err instanceof GeminiApiError) {
    if (err.kind === 'quota') return { message: err.userMessage, status: 429 }
    return { message: err.userMessage, status: 502 }
  }
  return null
}
