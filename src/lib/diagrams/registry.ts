export interface DiagramType {
  id: string
  label: string
  description: string
  mermaidDirective: string
  outputFormat: string
}

export const DIAGRAM_TYPES: DiagramType[] = [
  {
    id: 'er-diagram',
    label: 'ER Diagram',
    description: 'Entity-relationship diagram of the database schema',
    mermaidDirective: 'erDiagram',
    outputFormat: 'mermaid',
  },
  {
    id: 'class-diagram',
    label: 'Class Diagram',
    description: 'UML class diagram of the system architecture',
    mermaidDirective: 'classDiagram',
    outputFormat: 'mermaid',
  },
  {
    id: 'use-case-diagram',
    label: 'Use Case Diagram',
    description: 'Actors and their interactions with the system',
    mermaidDirective: 'flowchart',
    outputFormat: 'mermaid',
  },
  {
    id: 'activity-diagram',
    label: 'Activity Diagram',
    description: 'End-to-end workflow of key processes',
    mermaidDirective: 'flowchart',
    outputFormat: 'mermaid',
  },
  {
    id: 'sequence-diagram',
    label: 'Sequence Diagram',
    description: 'Interaction flow between system components',
    mermaidDirective: 'sequenceDiagram',
    outputFormat: 'mermaid',
  },
  {
    id: 'flowchart',
    label: 'Flowchart',
    description: 'Process flowchart for core workflows',
    mermaidDirective: 'flowchart',
    outputFormat: 'mermaid',
  },
]

export const DIAGRAM_TOTAL = DIAGRAM_TYPES.length

export function getDiagramType(id: string): DiagramType | undefined {
  return DIAGRAM_TYPES.find((t) => t.id === id)
}
