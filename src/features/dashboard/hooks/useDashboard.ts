'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export interface DashboardUser {
  id: string
  email: string
  name: string | null
  role: string
  avatarUrl: string | null
}

export interface DashboardProject {
  id: string
  name: string
  description: string | null
  status: string
  priority: string
  progress: number
  dueDate: string | null
  createdAt: string
  updatedAt: string
  owner: { id: string; name: string | null; email: string; avatarUrl: string | null } | null
  membersCount: number
  requirementsCount: number
}

export interface DashboardActivity {
  id: string
  action: string
  entity: string
  metadata: unknown
  projectId: string | null
  projectName: string | null
  user: { id: string; name: string | null; email: string; avatarUrl: string | null } | null
  createdAt: string
}

export interface DashboardData {
  user: DashboardUser
  activeProjects: number
  totalRequirements: number
  totalSpecifications: number
  totalUserStories: number
  totalDatabaseEntities: number
  totalApiEndpoints: number
  totalRisks: number
  totalFutureEnhancements: number
  completedProjects: number
  teamMembers: number
  recentProjects: DashboardProject[]
  recentActivities: DashboardActivity[]
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    fetch(`/api/dashboard?refresh=${refreshKey}`, { credentials: 'include', cache: 'no-store' })
      .then(async (res) => {
        const payload = await res.json().catch(() => null)
        if (!res.ok || !payload) {
          throw new Error(payload?.error || 'Failed to load dashboard')
        }
        return payload
      })
      .then((json) => {
        if (cancelled || !mounted.current) return
        if (!json.success) {
          setError(json.error || 'Unable to load dashboard')
          setData(null)
        } else {
          setData(json.data)
          setError('')
        }
      })
      .catch(() => {
        if (!cancelled && mounted.current) {
          setError('Unable to load dashboard')
          setData(null)
        }
      })
      .finally(() => {
        if (!cancelled && mounted.current) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const refresh = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  return { data, loading, error, refresh, refreshKey }
}
