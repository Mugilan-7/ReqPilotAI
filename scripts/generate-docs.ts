import { allPrompts } from '../src/lib/prompts'
import OpenAI from 'openai'
import * as fs from 'fs'
import * as path from 'path'

const PROJECT_CONTEXT = {
  name: 'ReqPilot AI',
  description:
    'An AI-powered software requirements management platform that helps teams capture, analyze, and generate comprehensive project documentation through intelligent conversations, voice meetings, and automated document generation.',
  vision:
    'Become the standard platform for AI-driven software requirements engineering, reducing documentation time by 80% while improving quality and completeness.',
  keyFeatures: [
    'AI Business Analyst with 9-area conversational requirements gathering',
    'AI Voice Meetings with real-time STT transcription and AI participant',
    'Smart Document Generation via 18 reusable LLM prompt templates',
    'Multi-Tenant Architecture with organization-scoped data isolation',
    'Export Engine supporting PDF, DOCX, MD, HTML, CSV, JSON',
  ],
  targetUsers: [
    'Business Analysts',
    'Product Managers',
    'Software Engineers',
    'QA Engineers',
    'Project Managers',
    'Stakeholders',
  ],
  techStack: [
    'Next.js 16 (App Router)',
    'Express.js with Clean Architecture',
    'MongoDB + MongoDB Node Driver',
    'OpenAI GPT-4o-mini',
    'Web Speech API',
    'Framer Motion',
    'Tailwind CSS v4',
    'JWT + bcryptjs + jose',
    'Zod validation',
  ],
}

async function main() {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    console.error('Error: OPENAI_API_KEY environment variable is required')
    console.error('Usage: OPENAI_API_KEY=sk-... npx tsx scripts/generate-docs.ts')
    process.exit(1)
  }

  const openai = new OpenAI({ apiKey })
  const outDir = path.resolve(__dirname, '../docs/generated')
  fs.mkdirSync(outDir, { recursive: true })

  console.log(`Generating ${allPrompts.length} documents for ${PROJECT_CONTEXT.name}...\n`)

  for (const prompt of allPrompts) {
    process.stdout.write(
      `  [${allPrompts.indexOf(prompt) + 1}/${allPrompts.length}] ${prompt.label}... `,
    )

    try {
      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: prompt.systemPrompt(PROJECT_CONTEXT) },
          { role: 'user', content: prompt.userPrompt(PROJECT_CONTEXT) },
        ],
        max_tokens: 4096,
        temperature: 0.7,
      })

      const content = response.choices[0]?.message?.content || 'Error: No content generated'
      const filePath = path.join(outDir, `${prompt.id}.md`)
      fs.writeFileSync(filePath, content, 'utf-8')
      console.log(`✓ saved to docs/generated/${prompt.id}.md`)
    } catch (err) {
      console.log(`✗ failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  console.log(`\nDone! ${allPrompts.length} documents generated in docs/generated/`)
}

main().catch(console.error)
