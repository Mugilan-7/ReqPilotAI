import { allPrompts } from '@/lib/prompts'

export interface SpecificationType {
  id: string
  title: string
  description: string
  promptId: string
  outputFormat: string
}

export const SPECIFICATION_TYPES: SpecificationType[] = [
  {
    id: 'executive-summary',
    title: 'Executive Summary',
    description: 'High-level overview of the project for stakeholders',
    promptId: 'executive-summary',
    outputFormat: 'markdown',
  },
  {
    id: 'project-scope',
    title: 'Project Scope',
    description: 'Defines boundaries, inclusions, and exclusions',
    promptId: 'project-scope',
    outputFormat: 'markdown',
  },
  {
    id: 'vision',
    title: 'Vision',
    description: 'Long-term vision and strategic alignment',
    promptId: 'vision',
    outputFormat: 'markdown',
  },
  {
    id: 'srs',
    title: 'Software Requirements Specification',
    description: 'Complete SRS document covering all aspects',
    promptId: 'srs',
    outputFormat: 'markdown',
  },
  {
    id: 'functional-requirements',
    title: 'Functional Requirements',
    description: 'Detailed functional requirements with IDs and priorities',
    promptId: 'functional-requirements',
    outputFormat: 'markdown',
  },
  {
    id: 'non-functional-requirements',
    title: 'Non-Functional Requirements',
    description: 'Performance, security, scalability and quality attributes',
    promptId: 'non-functional-requirements',
    outputFormat: 'markdown',
  },
  {
    id: 'user-stories',
    title: 'User Stories',
    description: 'User stories following standard template',
    promptId: 'user-stories',
    outputFormat: 'markdown',
  },
  {
    id: 'acceptance-criteria',
    title: 'Acceptance Criteria',
    description: 'Detailed acceptance criteria using Given/When/Then format',
    promptId: 'acceptance-criteria',
    outputFormat: 'markdown',
  },
  {
    id: 'use-cases',
    title: 'Use Cases',
    description: 'Detailed use cases with actors, preconditions, and flows',
    promptId: 'use-cases',
    outputFormat: 'markdown',
  },
  {
    id: 'database-schema',
    title: 'Database Schema',
    description: 'Logical database schema with entities, attributes, and relationships',
    promptId: 'database-schema',
    outputFormat: 'markdown',
  },
  {
    id: 'sql',
    title: 'SQL',
    description: 'DDL and DML SQL statements for the database schema',
    promptId: 'sql',
    outputFormat: 'markdown',
  },
  {
    id: 'rest-api',
    title: 'REST API',
    description: 'Complete REST API documentation with endpoints and schemas',
    promptId: 'rest-api',
    outputFormat: 'markdown',
  },
  {
    id: 'folder-structure',
    title: 'Folder Structure',
    description: 'Project folder structure with architecture explanation',
    promptId: 'folder-structure',
    outputFormat: 'markdown',
  },
  {
    id: 'sprint-planning',
    title: 'Sprint Planning',
    description: 'Sprint plan with goals, backlog items, and capacity',
    promptId: 'sprint-planning',
    outputFormat: 'markdown',
  },
  {
    id: 'risk-analysis',
    title: 'Risk Analysis',
    description: 'Risk identification, assessment, and mitigation strategies',
    promptId: 'risk-analysis',
    outputFormat: 'markdown',
  },
  {
    id: 'cost-estimation',
    title: 'Cost Estimation',
    description: 'Detailed cost breakdown including development, infrastructure, and operations',
    promptId: 'cost-estimation',
    outputFormat: 'markdown',
  },
  {
    id: 'test-cases',
    title: 'Test Cases',
    description: 'Comprehensive test cases covering functional and non-functional requirements',
    promptId: 'test-cases',
    outputFormat: 'markdown',
  },
  {
    id: 'deployment-checklist',
    title: 'Deployment Checklist',
    description: 'Pre-deployment, deployment, and post-deployment checklists',
    promptId: 'deployment-checklist',
    outputFormat: 'markdown',
  },
]

export const SPECIFICATION_TOTAL = SPECIFICATION_TYPES.length

export function getSpecificationType(id: string): SpecificationType | undefined {
  return SPECIFICATION_TYPES.find((t) => t.id === id)
}

export function getPromptForSpecification(id: string) {
  const specType = getSpecificationType(id)
  if (!specType) return undefined
  return allPrompts.find((p) => p.id === specType.promptId)
}
