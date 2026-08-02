'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/dashboard'
  const registered = searchParams.get('registered') === 'true'
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState<string | undefined>()
  const [touched, setTouched] = useState({ email: false, password: false })
  const [successMessage] = useState(
    registered ? 'Account created successfully! Please sign in.' : '',
  )
  const emailRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  const emailError = touched.email && !email.trim() ? 'Email is required' : ''
  const passwordError = touched.password && !password ? 'Password is required' : ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    setError('')
    setErrorCode(undefined)

    if (!email.trim() || !password) return

    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      setErrorCode(result.code)
    } else {
      router.push(redirect)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome back</h1>
        <p className="text-muted-foreground/70 mt-1.5 text-sm">
          Sign in to your account to continue
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {successMessage && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-600 dark:text-emerald-400">
            {successMessage}
          </div>
        )}

        {error && errorCode !== 'USER_NOT_FOUND' && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border px-4 py-3.5 text-sm">
            {error}
          </div>
        )}

        {error && errorCode === 'USER_NOT_FOUND' && (
          <div className="space-y-3">
            <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border px-4 py-3.5 text-sm">
              {error}
            </div>
            <Link
              href="/signup"
              className="flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-300 hover:from-purple-500 hover:to-blue-400 hover:shadow-purple-500/30"
            >
              Create Account
            </Link>
          </div>
        )}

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
            aria-describedby={emailError ? 'email-error' : undefined}
          />
          {emailError && (
            <p id="email-error" className="text-destructive mt-1.5 text-xs" role="alert">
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
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className={`border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-12 w-full rounded-xl border px-4 pr-11 text-sm transition-all duration-200 focus:ring-2 focus:outline-none ${passwordError ? 'border-destructive/50 focus:ring-destructive/30' : ''}`}
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? 'password-error' : undefined}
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
          {passwordError && (
            <p id="password-error" className="text-destructive mt-1.5 text-xs" role="alert">
              {passwordError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-muted-foreground/70 hover:text-primary text-xs font-medium transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="h-12 w-full gap-2 rounded-xl"
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign In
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

      <div className="mt-8 text-center">
        <Link
          href="/signup"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-300 hover:from-purple-500 hover:to-blue-400 hover:shadow-purple-500/30"
        >
          Create Account
        </Link>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
