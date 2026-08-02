import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const folderStructurePrompt: PromptTemplate = {
  id: 'folder-structure',
  label: 'Folder Structure',
  description: 'Project folder structure with architecture explanation',
  systemPrompt: () =>
    `You are a software architect. Document the project's folder structure and architecture in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Document the folder structure for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Include:
# Folder Structure

## Root
\`\`\`
project-root/
├── src/           # Source code
├── tests/         # Test files
├── docs/          # Documentation
└── ...
\`\`\`

## Architecture Overview
Explain the architecture pattern (Clean Architecture, MVC, etc.)

## Layer Descriptions
For each major directory:
- Purpose
- What goes in it
- Naming conventions
- Key files

## Key Design Patterns
Patterns used and where they are applied.`,
}
