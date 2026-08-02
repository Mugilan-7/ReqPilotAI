'use client'

import { createContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react'
import type { UserRole } from '@/types'

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: UserRole
  avatarUrl: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ error?: string; code?: string }>
  signup: (
    email: string,
    password: string,
    name?: string,
    acceptTerms?: boolean,
  ) => Promise<{ error?: string }>
  googleLogin: (credential: string) => Promise<{ error?: string }>
  logout: () => Promise<void>
  updateProfile: (data: Record<string, unknown>) => Promise<{ error?: string }>
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

async function fetchApi(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    const data = await res.json()
    if (!res.ok) return { error: data.error || `Request failed with status ${res.status}` }
    return data
  } catch (err) {
    const msg = err instanceof TypeError ? err.message : 'Network request failed'
    console.error('[FETCH] API call failed:', url, msg)
    return { error: msg }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const fetched = useRef(false)

  const refreshUser = useCallback(() => {
    if (fetched.current) return Promise.resolve()
    fetched.current = true
    return fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setUser(data?.data || null)
        setLoading(false)
      })
      .catch(() => {
        setUser(null)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetchApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    if (res.error) return { error: res.error, code: res.code }
    setUser(res.data)
    return {}
  }, [])

  const signup = useCallback(
    async (email: string, password: string, name?: string, acceptTerms?: boolean) => {
      const res = await fetchApi('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, confirmPassword: password, name, acceptTerms }),
      })
      if (res.error) return { error: res.error }
      return {}
    },
    [],
  )

  const googleLogin = useCallback(async (credential: string) => {
    const res = await fetchApi('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    })
    if (res.error) return { error: res.error }
    setUser(res.data)
    return {}
  }, [])

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (data: Record<string, unknown>) => {
    const res = await fetchApi('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    if (res.error) return { error: res.error }
    setUser(res.data)
    return {}
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, googleLogin, logout, updateProfile, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}
