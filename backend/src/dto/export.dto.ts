export interface CreateExportDto {
  format: 'PDF' | 'DOCX' | 'CSV' | 'JSON' | 'MARKDOWN' | 'HTML'
  projectId: string
  config?: {
    includeDiagrams?: boolean
    includeComments?: boolean
    template?: string
  }
}

export interface ExportResponse {
  id: string
  format: string
  status: string
  config: Record<string, unknown> | null
  fileUrl: string | null
  fileSize: number | null
  error: string | null
  projectId: string
  createdById: string
  createdAt: string
  completedAt: string | null
  updatedAt: string
  createdBy?: {
    id: string
    name: string | null
    email: string
  }
  project?: {
    id: string
    name: string
  }
}
