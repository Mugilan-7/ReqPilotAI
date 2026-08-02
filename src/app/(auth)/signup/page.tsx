'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Loader2, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton'
import { cn } from '@/lib/utils'

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 2) return { score, label: 'Weak', color: 'bg-destructive' }
  if (score <= 4) return { score, label: 'Medium', color: 'bg-amber-500' }
  return { score, label: 'Strong', color: 'bg-emerald-500' }
}

const requirements = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'At least 12 characters', test: (p: string) => p.length >= 12 },
  { label: 'Uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'Special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteToken = searchParams.get('invite') || ''
  const { signup } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false, confirmPassword: false })
  const emailRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  const strength = getPasswordStrength(password)
  const emailError = touched.email && !email.trim() ? 'Email is required' : ''
  const confirmPasswordError =
    touched.confirmPassword && password !== confirmPassword ? 'Passwords do not match' : ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ email: true, password: true, confirmPassword: true })
    setError('')

    if (!email.trim() || password.length < 8) return
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (!acceptTerms) {
      setError('You must accept the terms and conditions')
      return
    }

    setLoading(true)
    const result = await signup(email, password, name || undefined, true)
    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else if (inviteToken) {
      router.push(`/login?registered=true&redirect=${encodeURIComponent(`/invite/${inviteToken}`)}`)
    } else {
      router.push('/login?registered=true')
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Create an account</h1>
        <p className="text-muted-foreground/70 mt-1.5 text-sm">
          Start building with AI-powered requirements.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border px-4 py-3.5 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="name" className="text-foreground/80 mb-1.5 block text-sm font-medium">
            Name <span className="text-muted-foreground/50">(optional)</span>
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            className="border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-12 w-full rounded-xl border px-4 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="email" className="text-foreground/80 mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            ref={emailRef}
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            placeholder="you@company.com"
            required
            autoComplete="email"
            className={`border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-12 w-full rounded-xl border px-4 text-sm transition-all duration-200 focus:ring-2 focus:outline-none ${emailError ? 'border-destructive/50 focus:ring-destructive/30' : ''}`}
            aria-invalid={!!emailError}
          />
          {emailError && (
            <p className="text-destructive mt-1.5 text-xs" role="alert">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="text-foreground/80 mb-1.5 block text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              placeholder="Create a strong password"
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

          {password.length > 0 && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-3">
                <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      strength.color,
                    )}
                    style={{ width: `${(strength.score / 6) * 100}%` }}
                  />
                </div>
                <span className="text-muted-foreground w-14 text-right text-xs font-medium">
                  {strength.label}
                </span>
              </div>
              <ul className="space-y-1">
                {requirements.map((req) => {
                  const met = req.test(password)
                  return (
                    <li key={req.label} className="flex items-center gap-2 text-xs">
                      {met ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <X className="text-muted-foreground/40 h-3 w-3" />
                      )}
                      <span className={met ? 'text-muted-foreground' : 'text-muted-foreground/50'}>
                        {req.label}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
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
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
            placeholder="Re-enter your password"
            required
            autoComplete="new-password"
            className={`border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-12 w-full rounded-xl border px-4 pr-11 text-sm transition-all duration-200 focus:ring-2 focus:outline-none ${confirmPasswordError ? 'border-destructive/50 focus:ring-destructive/30' : ''}`}
            aria-invalid={!!confirmPasswordError}
          />
          {confirmPasswordError && (
            <p className="text-destructive mt-1.5 text-xs" role="alert">
              {confirmPasswordError}
            </p>
          )}
        </div>

        <div className="flex items-start gap-3">
          <input
            id="acceptTerms"
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="border-input bg-background mt-0.5 h-4 w-4 shrink-0 rounded border accent-purple-600"
          />
          <label htmlFor="acceptTerms" className="text-muted-foreground/70 text-xs leading-relaxed">
            I accept the{' '}
            <a
              href="/terms"
              className="text-primary hover:text-primary/80 underline underline-offset-2"
            >
              Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="/privacy"
              className="text-primary hover:text-primary/80 underline underline-offset-2"
            >
              Privacy Policy
            </a>
          </label>
        </div>

        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="h-12 w-full gap-2 rounded-xl"
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create Account
        </Button>
      </form>

      <div className="relative my-7">
        <div className="absolute inset-0 flex items-center">
          <div className="border-border/50 w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background text-muted-foreground/50 px-3">or continue with</span>
        </div>
      </div>

      <GoogleLoginButton />

      <p className="text-muted-foreground/70 mt-8 text-center text-sm">
        Already have an account?{' '}
        <Link
          href={
            inviteToken
              ? `/login?redirect=${encodeURIComponent(`/invite/${inviteToken}`)}`
              : '/login'
          }
          className="text-primary hover:text-primary/80 font-semibold transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  )
}
