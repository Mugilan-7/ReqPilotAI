// ---- Shared Types ----

export type Theme = 'light' | 'dark' | 'system'

export type SidebarState = 'expanded' | 'collapsed'

export interface PaginationParams {
  page: number
  limit: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// ---- Enums matching Prisma ----

export type UserRole = 'ADMIN' | 'MEMBER' | 'VIEWER'

export type ProjectStatus = 'ACTIVE' | 'DRAFT' | 'COMPLETED' | 'ARCHIVED'

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type RequirementType =
  'FUNCTIONAL' | 'NON_FUNCTIONAL' | 'BUSINESS' | 'TECHNICAL' | 'USER_STORY' | 'ACCEPTANCE_CRITERIA'

export type RequirementStatus =
  'DRAFT' | 'REVIEW' | 'APPROVED' | 'REJECTED' | 'IMPLEMENTED' | 'VERIFIED'
