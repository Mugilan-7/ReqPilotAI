import { callGemini, hasGeminiKey, geminiErrorResponse } from '@/lib/ai/gemini'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    try {
      await requireAuth()
    } catch {
      return Response.json({ success: false, error: 'Please log in to continue' }, { status: 401 })
    }

    if (!hasGeminiKey()) {
      return Response.json(
        {
          success: false,
          error: 'Gemini API is not configured.',
        },
        { status: 503 },
      )
    }

    const prompt = 'Reply with exactly one word: Hello'
    const text = await callGemini(prompt)

    return Response.json({
      success: true,
      response: text.trim(),
    })
  } catch (err) {
    const geminiErr = geminiErrorResponse(err)
    if (geminiErr) {
      return Response.json(
        { success: false, error: geminiErr.message },
        { status: geminiErr.status },
      )
    }
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}
