import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { callGemini } from '../src/lib/ai/gemini'
import { buildUserPrompt, parseAiResponse } from '../src/lib/ai/analyze-prompt'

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

const SYSTEM_PROMPT = `You are a Senior Business Analyst and Software Architect.
Your task is to analyze a project description and produce a complete Software Requirements Specification (SRS).
Always return ONLY valid JSON. No markdown, no explanation, no code fences.`

async function main() {
  loadEnv()
  const models = (
    process.argv[2] || 'gemini-3.5-flash,gemini-3.6-flash,gemini-3.1-flash-lite'
  ).split(',')
  for (const model of models) {
    process.env.GEMINI_MODEL = model
    const prompt = buildUserPrompt({
      projectTitle: 'Library Management System',
      projectDescription:
        'A system for students and librarians to manage books, borrowing and returns. Users can search the catalog, request borrowings, and librarians can approve returns and track overdue items.',
      domain: 'Education',
      targetUsers: 'Students, Librarians, Admins',
      platform: 'Web',
      language: 'English',
      features: 'Catalog search, book borrowing/returns, overdue tracking, user management',
    })
    const t0 = Date.now()
    try {
      const text = await callGemini(prompt, SYSTEM_PROMPT)
      const ms = Date.now() - t0
      let parsed
      try {
        parsed = parseAiResponse(text)
      } catch {
        console.log(
          `[${model}] HTTP/parse FAIL (${ms}ms): output was not valid JSON. First 150 chars: ${text.slice(0, 150)}`,
        )
        continue
      }
      const fr = (parsed.functionalRequirements || []).length
      const nfr = (parsed.nonFunctionalRequirements || []).length
      const us = (parsed.userStories || []).length
      const de = (parsed.databaseEntities || []).length
      console.log(
        `[${model}] STRUCTURED OK (${ms}ms): title="${(parsed.projectTitle || '').slice(0, 40)}" FR=${fr} NFR=${nfr} US=${us} DB=${de} summary=${(parsed.summary || '').slice(0, 40)}`,
      )
    } catch (err) {
      const e = err as Error & { status?: string }
      console.log(`[${model}] FAIL (${Date.now() - t0}ms): ${e.name}: ${e.message.slice(0, 220)}`)
    }
  }
}

main()
