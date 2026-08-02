export interface ProjectContext {
  name: string
  description: string
  vision?: string
  keyFeatures?: string[]
  targetUsers?: string[]
  techStack?: string[]
  status?: string
  requirements?: string
  functionalRequirements?: string
  nonFunctionalRequirements?: string
  userStories?: string
  acceptanceCriteria?: string
  databaseSchema?: string
  apiEndpoints?: string
  risks?: string
  futureEnhancements?: string
  analysisSummary?: string
  team?: string
  existingSpecs?: string
}

export interface PromptTemplate {
  id: string
  label: string
  description: string
  systemPrompt(context: ProjectContext): string
  userPrompt(context: ProjectContext): string
}

import { executiveSummaryPrompt } from './executive-summary'
import { projectScopePrompt } from './project-scope'
import { visionPrompt } from './vision'
import { srsPrompt } from './srs'
import { functionalRequirementsPrompt } from './functional-requirements'
import { nonFunctionalRequirementsPrompt } from './non-functional-requirements'
import { userStoriesPrompt } from './user-stories'
import { acceptanceCriteriaPrompt } from './acceptance-criteria'
import { useCasesPrompt } from './use-cases'
import { databaseSchemaPrompt } from './database-schema'
import { sqlPrompt } from './sql'
import { restApiPrompt } from './rest-api'
import { folderStructurePrompt } from './folder-structure'
import { sprintPlanningPrompt } from './sprint-planning'
import { riskAnalysisPrompt } from './risk-analysis'
import { costEstimationPrompt } from './cost-estimation'
import { testCasesPrompt } from './test-cases'
import { deploymentChecklistPrompt } from './deployment-checklist'

export {
  executiveSummaryPrompt,
  projectScopePrompt,
  visionPrompt,
  srsPrompt,
  functionalRequirementsPrompt,
  nonFunctionalRequirementsPrompt,
  userStoriesPrompt,
  acceptanceCriteriaPrompt,
  useCasesPrompt,
  databaseSchemaPrompt,
  sqlPrompt,
  restApiPrompt,
  folderStructurePrompt,
  sprintPlanningPrompt,
  riskAnalysisPrompt,
  costEstimationPrompt,
  testCasesPrompt,
  deploymentChecklistPrompt,
}

export const allPrompts: PromptTemplate[] = [
  executiveSummaryPrompt,
  projectScopePrompt,
  visionPrompt,
  srsPrompt,
  functionalRequirementsPrompt,
  nonFunctionalRequirementsPrompt,
  userStoriesPrompt,
  acceptanceCriteriaPrompt,
  useCasesPrompt,
  databaseSchemaPrompt,
  sqlPrompt,
  restApiPrompt,
  folderStructurePrompt,
  sprintPlanningPrompt,
  riskAnalysisPrompt,
  costEstimationPrompt,
  testCasesPrompt,
  deploymentChecklistPrompt,
]
