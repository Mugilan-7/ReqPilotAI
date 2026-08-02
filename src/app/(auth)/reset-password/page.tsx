'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''
  const email = searchParams.get('email') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (!token || !email) {
    return (
      <div className="text-center">
        <div className="bg-destructive/10 mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl">
          <EyeOff className="text-destructive h-6 w-6" />
        </div>
        <h1 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">Invalid link</h1>
        <p className="text-muted-foreground/70 mb-8 text-sm">
          This password reset link is invalid or has expired.
        </p>
        <Link
          href="/forgot-password"
          className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20 inline-flex h-12 items-center justify-center rounded-xl px-6 text-sm font-semibold shadow-lg transition-all duration-200"
        >
          Request a new reset link
        </Link>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || `Request failed with status ${res.status}`)
      } else {
        setSuccess(true)
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center">
        <div className="mb-5 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10">
            <CheckCircle2 className="h-7 w-7 text-emerald-500" />
          </div>
        </div>
        <h1 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">Password reset</h1>
        <p className="text-muted-foreground/70 mb-8 text-sm">
          Your password has been successfully reset.
        </p>
        <Link
          href="/login"
          className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-7 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-200 hover:from-purple-500 hover:to-blue-500"
        >
          Sign in with new password
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Set new password</h1>
        <p className="text-muted-foreground/70 mt-1.5 text-sm">
          Choose a strong password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border px-4 py-3.5 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="password" className="text-foreground/80 mb-1.5 block text-sm font-medium">
            New Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
              autoComplete="new-password"
              className="border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-12 w-full rounded-xl border px-4 pr-11 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3.5 -translate-y-1/2 transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="text-foreground/80 mb-1.5 block text-sm font-medium"
          >
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
            autoComplete="new-password"
            className="border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-12 w-full rounded-xl border px-4 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
          />
        </div>

        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="h-12 w-full gap-2 rounded-xl"
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Reset Password
        </Button>
      </form>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  )
}
