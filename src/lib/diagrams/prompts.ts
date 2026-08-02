import type { ProjectContext } from '@/lib/prompts'
import { formatProjectContext } from '@/lib/prompts/context'
import { DIAGRAM_TYPES, getDiagramType } from '@/lib/diagrams/registry'
import { MAX_DIAGRAM_REPAIR_ATTEMPTS } from '@/lib/diagrams/mermaid'

const DIRECTIVE_RULES: Record<string, string> = {
  'er-diagram': `- Use the "erDiagram" directive with proper Mermaid ER syntax.
- Each entity is a block with fields, and relationships use cardinality (||--o{, }o--||, ||--||).
- Only include entities that actually exist in the project's database schema, requirements, or context.
- Prefix every entity/relationship on its own line.`,
  'class-diagram': `- Use the "classDiagram" directive with Mermaid class syntax.
- Classes have attributes and methods (+public, -private), relationships use -->, <|--, *--, o--.
- Keep method names on one line.`,
  'use-case-diagram': `- Use a "flowchart" directive (graph TD) rendered as a use case diagram.
- Use subgraphs: "Actors" and one subgraph per system area.
- Actors are nodes (A1, A2, ...), use cases are nodes labeled UC1["Use case"], connect actor to use case with --- or -->.`,
  'activity-diagram': `- Use a "flowchart" directive ("flowchart TD") representing the activity flow.
- Use node shapes: ([Start]) for start, ([End]) for end, {...} for decisions, [...] for activities.
- Connect with --> arrows and label decision branches with |label|.`,
  'sequence-diagram': `- Use the "sequenceDiagram" directive.
- Declare actors and participants, then model messages with --> and ->> arrows and labels.
- Participants must come from the actual system components/actors in the context.`,
  flowchart: `- Use a "flowchart" directive (e.g., "flowchart TD") for the process flow.
- Use safe sequential node IDs: A, B, C, D, ... (never label text as an ID).
- Use label syntax like A["User submits project"] for readable node text.
- Use node shapes: ([Start]) / ([End]) for start/end, {...} for decisions, [...] for process steps.
- Label edges with |label| or after a colon.
- Keep labels concise. Avoid raw programming syntax inside labels.`,
}

const DIRECTIVE_HEAD: Record<string, string> = {
  'er-diagram': 'erDiagram',
  'class-diagram': 'classDiagram',
  'use-case-diagram': 'graph TD',
  'activity-diagram': 'flowchart TD',
  'sequence-diagram': 'sequenceDiagram',
  flowchart: 'flowchart TD',
}

const SAFETY_RULES = `- The diagram MUST describe THE USER'S PROJECT functionality. Never describe or reference ReqPilotAI's own UI, buttons, or pages (e.g. never use labels like "AI Generate", "Generate All", "Open settings").
- NEVER include onclick handlers, "click nodeId callback" lines, SingleClick, DoubleClick, HTML, JSX, React, or Markdown syntax inside the diagram.
- NEVER use backticks, code fences, or escape characters inside labels.
- Keep every node ID short and safe: uppercase letters and digits only (A, B, C, D1, ...).
- Never use placeholder text like "[Entity1]". Use real project entities, classes, actors, and flows derived from the provided context.
- Keep the diagram focused: 6-15 nodes/entities. Do not exceed 200 lines.`

export function buildDiagramSystemPrompt(diagramTypeId: string): string {
  const type = getDiagramType(diagramTypeId)
  const rules = DIRECTIVE_RULES[diagramTypeId] ?? DIRECTIVE_RULES.flowchart
  const directive = DIRECTIVE_HEAD[diagramTypeId] ?? 'flowchart TD'
  return `You are an expert software architect who produces clean, valid Mermaid diagrams. Generate a ${type?.label ?? 'diagram'} for the project.

Return the diagram as a single JSON object with exactly these fields:
{
  "title": "short descriptive title",
  "diagramType": "${diagramTypeId}",
  "mermaidCode": "the Mermaid source, starting with ${directive}"
}

Rules for the JSON response:
- Output ONLY the JSON object. No markdown fences, no prose before or after.
- The "mermaidCode" field MUST contain only the Mermaid source and MUST begin with the line: ${directive}
- Escape newlines and quotes properly so the JSON parses.

Rules for the Mermaid source:
${rules}
${SAFETY_RULES}`
}

export function buildDiagramUserPrompt(diagramTypeId: string, ctx: ProjectContext): string {
  const type = getDiagramType(diagramTypeId)
  const directive = DIRECTIVE_HEAD[diagramTypeId] ?? 'flowchart TD'

  let specific = ''
  switch (diagramTypeId) {
    case 'er-diagram':
      specific = `Model the database entities and their relationships. Include primary keys and foreign keys in each entity block.`
      break
    case 'class-diagram':
      specific = `Model the core classes in the system architecture: controllers, services, repositories, and domain models, plus the main relationships between them.`
      break
    case 'use-case-diagram':
      specific = `Model the actors and their use cases against the system. Group use cases into subgraphs by feature area.`
      break
    case 'activity-diagram':
      specific = `Model the end-to-end workflow of the system's most important process as a flowchart: start, activities, decisions, branches, and end.`
      break
    case 'sequence-diagram':
      specific = `Model the key interaction sequence in the system (e.g., a user request flowing through the layers). Include actors, participants, and message arrows.`
      break
    case 'flowchart':
    default:
      specific = `Model the core process flow of the system as a high-level workflow chart. The flow represents THE USER'S PROJECT functionality. Do NOT generate instructions about clicking application UI buttons or pages.`
      break
  }

  return `Generate the Mermaid source for a ${type?.label ?? 'diagram'} of the following project.

# Project Context
${formatProjectContext(ctx)}

# Task
${specific}

# Output Contract
- Return a single JSON object: {"title": "...", "diagramType": "${diagramTypeId}", "mermaidCode": "..."}
- The "mermaidCode" MUST begin with exactly: ${directive}
- No fences, no prose, no JSON code block wrapper. Only the JSON object itself.`
}

export function buildDiagramRepairPrompt(
  diagramTypeId: string,
  previousContent: string,
  error: string,
  attempt: number,
): string {
  const type = getDiagramType(diagramTypeId)
  const directive = DIRECTIVE_HEAD[diagramTypeId] ?? 'flowchart TD'

  return `The previous attempt to generate a ${type?.label ?? 'diagram'} Mermaid diagram failed validation.

# Validation error (attempt ${attempt} of ${MAX_DIAGRAM_REPAIR_ATTEMPTS})
${error}

# Previous output
${previousContent}

# Task
Return a corrected, valid Mermaid diagram for the same project as a single JSON object:
{"title": "...", "diagramType": "${diagramTypeId}", "mermaidCode": "..."}

Rules:
- The "mermaidCode" MUST begin with exactly the line: ${directive}
- Fix the validation error above and any syntax problems in the previous output.
- Keep node IDs short and safe (A, B, C, ...). Never use backticks, code fences, onclick handlers, or HTML inside the diagram.
- Output ONLY the JSON object. No fences, no prose, no markdown.`
}

export const DIAGRAM_TYPE_IDS = DIAGRAM_TYPES.map((t) => t.id)
