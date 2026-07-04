'use client'

import { type ReactNode } from 'react'
import { useAuth } from '@/hooks/use-auth'
import type { UserRole } from '@/types'

interface RequireRoleProps {
  roles: UserRole[]
  children: ReactNode
  fallback?: ReactNode
}

export function RequireRole({ roles, children, fallback }: RequireRoleProps) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    return fallback ? <>{fallback}</> : null
  }

  return <>{children}</>
}
