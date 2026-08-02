import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const databaseSchemaPrompt: PromptTemplate = {
  id: 'database-schema',
  label: 'Database Schema',
  description: 'Logical database schema with entities, attributes, and relationships',
  systemPrompt: () =>
    `You are a database architect. Design and document the database schema in markdown.`,
  userPrompt: (ctx: ProjectContext) => `Design the database schema for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Document with:
# Database Schema

## Entity Relationship Summary
Brief overview of main entities and relationships.

## Entity: [Table Name]
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary key |
| ... | ... | ... | ... |

## Relationships
- [Table1].id → [Table2].[table1_id] (1:N)
- [Table2].id → [Table3].[table2_id] (1:N)

## Indexes
| Table | Index | Columns | Type |
|-------|-------|---------|------|

## Key Design Decisions
Explain any important schema choices.`,
}
