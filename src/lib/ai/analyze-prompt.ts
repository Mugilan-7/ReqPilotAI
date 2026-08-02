export interface AnalyzeInput {
  projectTitle: string
  projectDescription: string
  domain?: string
  targetUsers?: string
  platform?: string
  language?: string
  features?: string
}

export interface AiAnalysisResult {
  projectTitle: string
  summary: string
  modules: { name: string; description: string }[]
  functionalRequirements: { title: string; description: string; priority: string }[]
  nonFunctionalRequirements: { title: string; description: string; priority: string }[]
  userStories: { title: string; description: string; priority: string }[]
  acceptanceCriteria: { description: string; userStoryTitle?: string }[]
  databaseEntities: { name: string; description: string; fields: string }[]
  apiEndpoints: {
    method: string
    path: string
    description: string
    requestBody: string
    responseBody: string
  }[]
  techStack: { name: string; category: string; description: string }[]
  risks: { title: string; description: string; severity: string; mitigation: string }[]
  futureEnhancements: { title: string; description: string; priority: string }[]
}

export function buildUserPrompt(input: AnalyzeInput): string {
  return `Analyze the following project and produce a comprehensive Software Requirements Specification.

Project Title: ${input.projectTitle}
Project Description: ${input.projectDescription}${input.domain ? `\nDomain: ${input.domain}` : ''}${input.targetUsers ? `\nTarget Users: ${input.targetUsers}` : ''}${input.platform ? `\nPlatform: ${input.platform}` : ''}${input.language ? `\nLanguage: ${input.language}` : ''}${input.features ? `\nKey Features: ${input.features}` : ''}

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{
  "projectTitle": "",
  "summary": "Executive summary of the project",
  "modules": [
    { "name": "Module name", "description": "What this module does" }
  ],
  "functionalRequirements": [
    { "title": "FR-001: Title", "description": "Detailed description", "priority": "HIGH|MEDIUM|LOW" }
  ],
  "nonFunctionalRequirements": [
    { "title": "NFR-001: Title", "description": "Detailed description", "priority": "HIGH|MEDIUM|LOW" }
  ],
  "userStories": [
    { "title": "As a [user], I want to [action]", "description": "Acceptance context", "priority": "HIGH|MEDIUM|LOW" }
  ],
  "acceptanceCriteria": [
    { "description": "Given/When/Then format", "userStoryTitle": "Reference to user story title" }
  ],
  "databaseEntities": [
    { "name": "EntityName", "description": "Purpose", "fields": "JSON array of {name, type, constraints}" }
  ],
  "apiEndpoints": [
    { "method": "GET|POST|PUT|DELETE", "path": "/api/resource", "description": "Purpose", "requestBody": "JSON or empty", "responseBody": "JSON or empty" }
  ],
  "techStack": [
    { "name": "Technology", "category": "Frontend|Backend|Database|DevOps|Testing", "description": "Why chosen" }
  ],
  "risks": [
    { "title": "Risk title", "description": "Description", "severity": "HIGH|MEDIUM|LOW", "mitigation": "How to mitigate" }
  ],
  "futureEnhancements": [
    { "title": "Feature title", "description": "Description", "priority": "HIGH|MEDIUM|LOW" }
  ]
}`
}

export function parseAiResponse(text: string): AiAnalysisResult {
  let cleaned = text.trim()
  if (cleaned.startsWith('```')) {
    const end = cleaned.indexOf('\n')
    cleaned = cleaned.slice(end + 1)
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3)
  }
  cleaned = cleaned.trim()
  const parsed = JSON.parse(cleaned) as AiAnalysisResult
  if (!parsed.projectTitle) {
    parsed.projectTitle = parsed.projectTitle || ''
  }
  return parsed
}
