export interface CreateProjectDto {
  name: string
  description?: string | null
  status?: 'ACTIVE' | 'DRAFT' | 'COMPLETED' | 'ARCHIVED'
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  dueDate?: string | null
  templateId?: string | null
}

export interface UpdateProjectDto {
  name?: string
  description?: string | null
  status?: 'ACTIVE' | 'DRAFT' | 'COMPLETED' | 'ARCHIVED'
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  progress?: number
  dueDate?: string | null
}

export interface ProjectResponse {
  id: string
  name: string
  description: string | null
  status: string
  priority: string
  progress: number
  dueDate: string | null
  ownerId: string
  templateId: string | null
  createdAt: string
  updatedAt: string
  owner?: {
    id: string
    name: string | null
    email: string
    avatarUrl: string | null
  }
  _count?: {
    requirements: number
    documents: number
    meetings: number
    diagrams: number
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
