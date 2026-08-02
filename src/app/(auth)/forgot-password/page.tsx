'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || `Request failed with status ${res.status}`)
      } else {
        setSent(true)
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="mb-5 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10">
            <CheckCircle2 className="h-7 w-7 text-emerald-500" />
          </div>
        </div>
        <h1 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">Check your email</h1>
        <p className="text-muted-foreground/70 mb-8 text-sm leading-relaxed">
          If an account exists for <span className="text-foreground font-semibold">{email}</span>,
          we&apos;ve sent a password reset link.
        </p>
        <Link
          href="/login"
          className="text-primary hover:text-primary/80 inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/login"
          className="text-muted-foreground/70 hover:text-foreground mb-6 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Reset your password</h1>
        <p className="text-muted-foreground/70 mt-1.5 text-sm">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border px-4 py-3.5 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="text-foreground/80 mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
            autoComplete="email"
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
          Send Reset Link
        </Button>
      </form>
    </div>
  )
}
