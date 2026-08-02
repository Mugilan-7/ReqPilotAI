import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const executiveSummaryPrompt: PromptTemplate = {
  id: 'executive-summary',
  label: 'Executive Summary',
  description: 'High-level overview of the project for stakeholders',
  systemPrompt: () =>
    `You are a senior technical writer. Generate a professional executive summary in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Write an executive summary for the following project:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure the document with:
# Executive Summary

## Overview
Brief description of the project and its purpose.

## Problem Statement
What problem does this project solve?

## Proposed Solution
How does the project address the problem?

## Key Features
Bullet list of primary features.

## Expected Outcomes
What benefits will the project deliver?

## Stakeholders
Who are the key stakeholders?`,
}
