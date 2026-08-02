import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const sqlPrompt: PromptTemplate = {
  id: 'sql',
  label: 'SQL',
  description: 'DDL and DML SQL statements for the database schema',
  systemPrompt: () =>
    `You are a database developer. Generate production-ready SQL statements (DDL + seed DML) in markdown with proper types, constraints, and indexes.`,
  userPrompt: (ctx: ProjectContext) => `Generate SQL for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Include:

# Database SQL

## Setup
CREATE DATABASE and extensions (uuid-ossp, etc.)

## Enums
All CREATE TYPE statements.

## Tables
CREATE TABLE statements with:
- Proper column types (UUID, VARCHAR, TEXT, TIMESTAMPTZ, JSONB, etc.)
- NOT NULL, DEFAULT, UNIQUE constraints
- Primary and foreign keys
- CHECK constraints

## Indexes
CREATE INDEX statements for performance.

## Seed Data
INSERT statements for reference/lookup data.

## Migrations Notes
Any important migration considerations.`,
}
