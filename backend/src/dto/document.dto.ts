export interface CreateDocumentDto {
  title: string
  type: string
  content: string
  projectId?: string | null
}

export interface UpdateDocumentDto {
  title?: string
  content?: string
  type?: string
}

export interface DocumentResponse {
  id: string
  title: string
  type: string
  content: string
  projectId: string | null
  createdById: string
  createdAt: string
  updatedAt: string
  createdBy?: {
    id: string
    name: string | null
    email: string
  }
  project?: {
    id: string
    name: string
  } | null
  _count?: {
    versions: number
    shareLinks: number
  }
}
