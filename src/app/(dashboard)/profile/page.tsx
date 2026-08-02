'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Loader2,
  Save,
  Eye,
  EyeOff,
  LogOut,
  User,
  Mail,
  Shield,
  Monitor,
  Trash2,
} from 'lucide-react'

interface Session {
  id: string
  userAgent: string | null
  ipAddress: string | null
  createdAt: string
  expiresAt: string
}

export default function ProfilePage() {
  const { user, updateProfile, logout, loading } = useAuth()
  const router = useRouter()
  const [name, setName] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(true)
  const [revoking, setRevoking] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    fetch('/api/auth/sessions')
      .then((res) => res.json())
      .then((data) => {
        if (mounted) setSessions(data.data || [])
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setSessionsLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const formatUA = (ua: string | null) => {
    if (!ua) return 'Unknown device'
    if (ua.includes('Chrome')) return 'Chrome'
    if (ua.includes('Firefox')) return 'Firefox'
    if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari'
    if (ua.includes('Edge')) return 'Edge'
    return 'Browser'
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setSaving(true)
    const data: Record<string, unknown> = { name: name || user?.name }
    if (newPassword) {
      data.currentPassword = currentPassword
      data.newPassword = newPassword
    }
    const result = await updateProfile(data)
    setSaving(false)
    if (result.error) {
      setMessage({ text: result.error, type: 'error' })
    } else {
      setMessage({ text: 'Profile updated successfully', type: 'success' })
      setCurrentPassword('')
      setNewPassword('')
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  const handleRevokeSession = async (sessionId: string) => {
    setRevoking(sessionId)
    try {
      await fetch('/api/auth/sessions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    } catch {
      // silently fail
    } finally {
      setRevoking(null)
    }
  }

  const roleColors: Record<string, string> = {
    ADMIN: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    MEMBER: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    VIEWER: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="border-primary/30 border-t-primary h-8 w-8 animate-spin rounded-full border-4" />
      </div>
    )
  }

  if (!user) return null

  const displayName = name || user.name || ''

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Profile</h1>
          <p className="text-muted-foreground/70 mt-1 text-sm">Manage your account settings</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-muted-foreground hover:text-destructive h-10 gap-2 rounded-xl px-4"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>

      <Card className="border-border/50 overflow-hidden rounded-2xl shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg tracking-tight">Account Information</CardTitle>
          <CardDescription>Your account details and role</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="bg-muted/30 border-border/50 flex items-center gap-5 rounded-2xl border p-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-2xl font-bold text-white shadow-lg shadow-purple-500/20">
              {(displayName || user.email)[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-semibold tracking-tight">
                  {displayName || 'Unnamed'}
                </span>
                <Badge className={`${roleColors[user.role]} rounded-full`}>{user.role}</Badge>
              </div>
              <div className="text-muted-foreground/70 mt-2 flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {user.email}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-muted-foreground/70 bg-muted/20 flex items-center gap-2.5 rounded-xl p-3">
              <Shield className="text-primary h-4 w-4" />
              <span>
                Role: <span className="text-foreground font-semibold">{user.role}</span>
              </span>
            </div>
            <div className="text-muted-foreground/70 bg-muted/20 flex items-center gap-2.5 rounded-xl p-3">
              <User className="text-primary h-4 w-4" />
              <span>
                ID:{' '}
                <span className="text-foreground font-mono text-xs">{user.id.slice(0, 8)}...</span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50 overflow-hidden rounded-2xl shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg tracking-tight">Edit Profile</CardTitle>
          <CardDescription>Update your name and password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            {message && (
              <div
                className={`rounded-xl px-4 py-3.5 text-sm ${
                  message.type === 'success'
                    ? 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
                    : 'bg-destructive/10 text-destructive border-destructive/20 border'
                }`}
                role="alert"
              >
                {message.text}
              </div>
            )}

            <div>
              <label
                htmlFor="profile-name"
                className="text-foreground/80 mb-1.5 block text-sm font-medium"
              >
                Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={displayName}
                onChange={(e) => setName(e.target.value)}
                className="border-input bg-background text-foreground focus:ring-primary/30 h-12 w-full rounded-xl border px-4 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
              />
            </div>

            <div className="border-border/50 border-t pt-5">
              <p className="mb-4 text-sm font-semibold tracking-tight">Change Password</p>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="current-password"
                    className="text-foreground/80 mb-1.5 block text-sm font-medium"
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="current-password"
                      type={showCurrent ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      autoComplete="current-password"
                      className="border-input bg-background text-foreground focus:ring-primary/30 h-12 w-full rounded-xl border px-4 pr-11 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3.5 -translate-y-1/2 transition-colors"
                      tabIndex={-1}
                      aria-label={showCurrent ? 'Hide password' : 'Show password'}
                    >
                      {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="new-password"
                    className="text-foreground/80 mb-1.5 block text-sm font-medium"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      className="border-input bg-background text-foreground focus:ring-primary/30 h-12 w-full rounded-xl border px-4 pr-11 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3.5 -translate-y-1/2 transition-colors"
                      tabIndex={-1}
                      aria-label={showNew ? 'Hide password' : 'Show password'}
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                variant="gradient"
                className="h-12 gap-2 rounded-xl px-6"
                disabled={saving}
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/50 overflow-hidden rounded-2xl shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg tracking-tight">Active Sessions</CardTitle>
          <CardDescription>Manage devices and sessions signed in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          {sessionsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-muted-foreground/70 py-8 text-center text-sm">
              No active sessions found.
            </p>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-muted/20 border-border/50 flex items-center justify-between rounded-xl border p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-muted flex h-9 w-9 items-center justify-center rounded-lg">
                      <Monitor className="text-muted-foreground h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{formatUA(session.userAgent)}</p>
                      <p className="text-muted-foreground/70 text-xs">
                        {session.ipAddress ? `${session.ipAddress} · ` : ''}
                        {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRevokeSession(session.id)}
                    disabled={revoking === session.id}
                    className="text-muted-foreground hover:text-destructive h-9 w-9 p-0"
                    title="Revoke session"
                  >
                    {revoking === session.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
