export const MAX_DIAGRAM_REPAIR_ATTEMPTS = 2

const KNOWN_DIRECTIVES = [
  'erDiagram',
  'classDiagram',
  'sequenceDiagram',
  'stateDiagram-v2',
  'stateDiagram',
  'flowchart',
  'graph TD',
  'graph LR',
  'graph TB',
  'graph RL',
  'graph BT',
  'journey',
  'gantt',
  'pie',
  'mindmap',
  'timeline',
  'quadrantChart',
  'sankey-beta',
  'block-beta',
  'C4Context',
  'gitGraph',
  'xychart-beta',
]

export function isMermaidDirective(line: string): boolean {
  const trimmed = line.trim()
  return KNOWN_DIRECTIVES.some((d) => trimmed === d || trimmed.startsWith(`${d} `))
}

export interface MermaidExtraction {
  code: string
  error?: string
  title?: string
  diagramType?: string
}

/**
 * Extracts and hardens Mermaid source from raw AI output. Never pass raw model
 * output to the renderer — always route it through this function first.
 */
export function extractMermaidSource(text: string): MermaidExtraction {
  const input = text.trim()

  // Case 1: response is a JSON string wrapping the diagram.
  if (input.startsWith('{') || input.startsWith('[')) {
    try {
      const parsed = JSON.parse(input) as unknown
      const candidates = ['definition', 'code', 'mermaid', 'mermaidCode', 'source', 'diagram']
      for (const key of candidates) {
        const value = extractKey(parsed, key)
        if (typeof value === 'string' && value.trim()) {
          return sanitizeMermaid(value)
        }
      }
    } catch {
      // not JSON, fall through
    }
  }

  // Case 2: fenced mermaid block.
  const fenced = input.match(/```(?:mermaid)?\s*\n([\s\S]*?)\n```/)
  if (fenced?.[1]?.trim()) {
    return sanitizeMermaid(fenced[1])
  }

  // Case 3: plain text — find the directive line and take everything after.
  const lines = input.split('\n')
  const start = lines.findIndex((l) => isMermaidDirective(l))
  if (start >= 0) {
    let code = lines.slice(start).join('\n')
    // Drop trailing prose after a code block closes with an unmatched ```.
    const closeFence = code.match(/\n```/)
    if (closeFence?.index != null) {
      code = code.slice(0, closeFence.index)
    }
    return sanitizeMermaid(code)
  }

  return { code: '', error: 'No Mermaid diagram found in the AI response.' }
}

function extractKey(value: unknown, key: string): unknown {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = extractKey(item, key)
      if (found !== undefined) return found
    }
    return undefined
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (key in obj) return obj[key]
    for (const v of Object.values(obj)) {
      const found = extractKey(v, key)
      if (found !== undefined) return found
    }
  }
  return undefined
}

export function sanitizeMermaid(raw: string): MermaidExtraction {
  let code = raw.replace(/\r\n/g, '\n')

  // Strip YAML front-matter.
  code = code.replace(/^---\n[\s\S]*?\n---\n?/, '')

  // Strip stray code fences.
  code = code.replace(/^```(?:mermaid)?\s*$/gm, '')

  // Remove onclick handlers and mermaid "click node callback" lines. These
  // routinely break rendering (e.g. "SingleClick ... got STR") and are never
  // needed for static diagrams.
  code = code.replace(/^\s*click\s+\w+\s+\S+/gm, '').replace(/onclick\s*=\s*"[^"]*"/gi, '')

  // Remove stray backticks from labels.
  code = code.replace(/`+/g, '')

  // Trim trailing prose lines that follow the diagram body.
  const lines = code.split('\n')
  let end = lines.length
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim()
    if (line === '') continue
    if (isDiagramContentLine(line)) {
      end = i + 1
      break
    }
  }
  code = lines.slice(0, end).join('\n')

  // Collapse 3+ blank lines into one.
  code = code.replace(/\n{3,}/g, '\n\n').trim()

  const MAX_LENGTH = 20000
  if (code.length > MAX_LENGTH) {
    code = code.slice(0, MAX_LENGTH)
  }

  if (!code) return { code: '', error: 'Mermaid source is empty.' }

  const validation = validateMermaidSource(code)
  if (!validation.valid) {
    return { code: '', error: validation.error }
  }

  return { code }
}

function isDiagramContentLine(line: string): boolean {
  const t = line.trim()
  if (!t) return false
  if (isMermaidDirective(t)) return true
  // Entity/class blocks and node shapes.
  if (t.includes('{') || t.includes('}')) return true
  // Mermaid keywords and directives.
  if (
    /^(actor|participant|activate|deactivate|note over|loop|alt|opt|par|and|end|state|subgraph|class|direction|title|autonumber|section|click|style)\b/i.test(
      t,
    )
  )
    return true
  // Sequence, flowchart, state, ER arrows.
  if (/-->|->>|-->>|--x|-x|--o|-o|--\)|-\)|==>|=>|---|\]/.test(t)) return true
  // State markers and node references like [*] or [NodeId].
  if (/^\s*\[/.test(t)) return true
  return false
}

export function validateMermaidSource(code: string): { valid: boolean; error?: string } {
  if (!code.trim()) return { valid: false, error: 'Mermaid source is empty.' }

  const firstLine = code.trim().split('\n')[0].trim()
  if (!isMermaidDirective(firstLine)) {
    return {
      valid: false,
      error:
        'Invalid Mermaid diagram: the source must start with a diagram directive (e.g., erDiagram, classDiagram, sequenceDiagram, flowchart, stateDiagram-v2).',
    }
  }

  // Balanced braces for entity/class blocks. Skip ER cardinality symbols
  // (||--o{ ... }o--||) which legitimately use braces.
  let depth = 0
  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    const prev = code[i - 1]
    const next = code[i + 1]
    if (ch === '{' && prev === 'o') continue
    if (ch === '}' && next === 'o') continue
    if (ch === '{') depth++
    if (ch === '}') depth--
    if (depth < 0) return { valid: false, error: 'Unbalanced braces in Mermaid source.' }
  }
  if (depth !== 0) return { valid: false, error: 'Unbalanced braces in Mermaid source.' }

  return { valid: true }
}
