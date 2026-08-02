import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

function loadEnv() {
  const envPath = join(process.cwd(), '.env')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const t = line.trim()
    if (t.startsWith('#') || !t.includes('=')) continue
    const i = t.indexOf('=')
    const k = t.slice(0, i).trim()
    if (!k || k in process.env) continue
    let v = t.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
      v = v.slice(1, -1)
    process.env[k] = v
  }
}

async function main() {
  loadEnv()
  const key = process.env.GEMINI_API_KEY || ''
  console.log('GEMINI_API_KEY PRESENT:', key.length > 0 ? 'YES (' + key.length + ' chars)' : 'NO')

  if (!key) return

  // 1. List available models (validates key + shows supported models)
  const modelsUrl =
    'https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key)
  try {
    const res = await fetch(modelsUrl, { signal: AbortSignal.timeout(15000) })
    const body = (await res.json()) as {
      models?: { name: string }[]
      error?: { code: number; status: string; message: string }
    }
    console.log('MODELS HTTP:', res.status)
    if (body.error) {
      console.log('MODELS ERROR:', body.error.code, body.error.status, '-', body.error.message)
    } else {
      const names = (body.models || []).map((m) => m.name)
      const flash = names.filter((n) => /flash/i.test(n))
      console.log('MODELS COUNT:', names.length)
      console.log('FLASH MODELS:', flash.join(', ') || '(none)')
    }
  } catch (e) {
    console.log('MODELS REQUEST ERROR:', (e as Error).message)
  }

  // 2. Minimal generateContent test per model
  const models = [
    process.env.GEMINI_MODEL || 'gemini-3.5-flash',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-1.5-flash',
  ]
  for (const model of new Set(models)) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: 'Reply with exactly: ReqPilot AI connected' }] },
          ],
          generationConfig: { temperature: 0.1, maxOutputTokens: 100 },
        }),
        signal: AbortSignal.timeout(30000),
      })
      const body = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
        error?: { code: number; status: string; message: string }
      }
      const text = body.candidates?.[0]?.content?.parts?.[0]?.text
      if (res.ok) {
        console.log(`[${model}] HTTP ${res.status} OK -> "${(text || '').slice(0, 80)}"`)
      } else {
        const err = body.error
        console.log(
          `[${model}] HTTP ${res.status} ERROR code=${err?.code ?? '?'} status=${err?.status ?? '?'} msg=${(err?.message || '').slice(0, 300)}`,
        )
      }
    } catch (e) {
      console.log(`[${model}] REQUEST ERROR:`, (e as Error).message)
    }
  }
}

main()
