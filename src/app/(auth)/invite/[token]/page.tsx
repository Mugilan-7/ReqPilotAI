'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Loader2, MailCheck, CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

type InviteData = {
  project: { id: string; name: string }
  email: string
  role: string
  expiresAt: string | null
  userExists: boolean
  isSignedIn: boolean
  matchesSessionEmail: boolean
}

type InviteState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; data: InviteData }
  | { status: 'done'; message: string; projectId: string }

export default function InvitePage() {
  const params = useParams<{ token: string }>()
  const router = useRouter()
  const token = params?.token || ''
  const { user, loading: authLoading, logout } = useAuth()

  const [state, setState] = useState<InviteState>({ status: 'loading' })
  const [acceptError, setAcceptError] = useState('')
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetch(`/api/invitations/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        if (!data.success || !data.data) {
          setState({
            status: 'error',
            error: data.error || 'This invitation is invalid or has expired',
          })
        } else {
          setState({ status: 'ready', data: data.data })
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', error: 'Failed to load invitation' })
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const handleAccept = async () => {
    setAcceptError('')
    setAccepting(true)
    try {
      const res = await fetch(`/api/invitations/${token}`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setAcceptError(data.error || 'Failed to accept invitation')
        setAccepting(false)
        return
      }
      setState({
        status: 'done',
        message: data.message || 'You have joined this project',
        projectId: data.data?.projectId,
      })
    } catch {
      setAcceptError('Failed to accept invitation')
      setAccepting(false)
    }
  }

  const handleSignOut = async () => {
    await logout()
    router.refresh()
  }

  const signInHref = `/login?redirect=${encodeURIComponent(`/invite/${token}`)}`
  const signUpHref = `/signup?invite=${encodeURIComponent(token)}`

  if (!token) {
    return (
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8 text-center">
        <XCircle className="text-destructive mx-auto mb-4 h-10 w-10" />
        <h1 className="text-lg font-semibold">Invitation unavailable</h1>
        <p className="text-muted-foreground/70 mt-2 text-sm">Missing invitation token.</p>
        <Link
          href="/"
          className="text-primary hover:text-primary/80 mt-6 block text-sm font-medium"
        >
          Go to ReqPilot AI
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-8 flex items-center justify-center gap-2.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 shadow-lg shadow-purple-500/20">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
      </div>

      {state.status === 'loading' && (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <Loader2 className="text-primary h-8 w-8 animate-spin" />
          <p className="text-muted-foreground/70 text-sm">Loading invitation…</p>
        </div>
      )}

      {state.status === 'error' && (
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8 text-center">
          <XCircle className="text-destructive mx-auto mb-4 h-10 w-10" />
          <h1 className="text-lg font-semibold">Invitation unavailable</h1>
          <p className="text-muted-foreground/70 mt-2 text-sm">{state.error}</p>
          <Link
            href="/"
            className="text-primary hover:text-primary/80 mt-6 block text-sm font-medium"
          >
            Go to ReqPilot AI
          </Link>
        </div>
      )}

      {state.status === 'ready' && state.data && (
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8">
          <div className="mb-4 flex justify-center">
            <MailCheck className="text-primary h-10 w-10" />
          </div>
          <h1 className="text-center text-xl font-bold tracking-tight">
            You&apos;re invited to <span className="text-primary">{state.data.project.name}</span>
          </h1>
          <p className="text-muted-foreground/70 mt-2 text-center text-sm">
            Join as{' '}
            <span className="text-foreground font-medium">
              {state.data.role.replace(/_/g, ' ')}
            </span>{' '}
            · <span className="text-muted-foreground">{state.data.email}</span>
          </p>

          <div className="mt-8">
            {state.data.matchesSessionEmail ? (
              <>
                <Button
                  variant="gradient"
                  size="lg"
                  className="h-12 w-full gap-2 rounded-xl"
                  onClick={handleAccept}
                  disabled={accepting}
                >
                  {accepting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Accept Invitation
                </Button>
                {acceptError && (
                  <p className="text-destructive mt-3 text-center text-sm">{acceptError}</p>
                )}
              </>
            ) : state.data.isSignedIn ? (
              <div className="space-y-4 text-center">
                <p className="text-muted-foreground/70 text-sm">
                  Signed in as <span className="text-foreground font-medium">{user?.email}</span>.
                  This invitation is addressed to{' '}
                  <span className="text-foreground font-medium">{state.data.email}</span>.
                </p>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 w-full rounded-xl"
                  onClick={handleSignOut}
                >
                  Sign out and switch account
                </Button>
              </div>
            ) : state.data.userExists ? (
              <div className="space-y-3 text-center">
                <p className="text-muted-foreground/70 text-sm">
                  Sign in with{' '}
                  <span className="text-foreground font-medium">{state.data.email}</span> to accept
                  this invitation.
                </p>
                <Link href={signInHref} className="block">
                  <Button variant="gradient" size="lg" className="h-12 w-full rounded-xl">
                    Sign in to accept
                  </Button>
                </Link>
                <p className="text-muted-foreground/50 text-xs">
                  New here?{' '}
                  <Link
                    href={signUpHref}
                    className="text-primary hover:text-primary/80 font-medium"
                  >
                    Create an account instead
                  </Link>
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <p className="text-muted-foreground/70 text-sm">
                  Create an account with{' '}
                  <span className="text-foreground font-medium">{state.data.email}</span> to accept
                  this invitation.
                </p>
                <Link href={signUpHref} className="block">
                  <Button variant="gradient" size="lg" className="h-12 w-full rounded-xl">
                    Create account to accept
                  </Button>
                </Link>
                <p className="text-muted-foreground/50 text-xs">
                  Already have an account?{' '}
                  <Link
                    href={signInHref}
                    className="text-primary hover:text-primary/80 font-medium"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {state.status === 'done' && (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-8 text-center">
          <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-emerald-500" />
          <h1 className="text-lg font-semibold">{state.message}</h1>
          <p className="text-muted-foreground/70 mt-2 text-sm">
            You can now collaborate on this project.
          </p>
          <button
            onClick={() => router.push(`/projects/${state.projectId}`)}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-300 hover:from-purple-500 hover:to-blue-400"
          >
            Open Project
          </button>
        </div>
      )}

      {authLoading && state.status === 'ready' && (
        <p className="text-muted-foreground/50 mt-4 text-center text-xs">Checking session…</p>
      )}
    </div>
  )
}
