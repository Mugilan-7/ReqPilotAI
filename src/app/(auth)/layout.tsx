import { Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background relative flex min-h-screen">
      {/* Left panel - branding */}
      <div className="via-background to-background relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-purple-950/80 p-16 lg:flex lg:w-1/2">
        <div
          className="absolute inset-0 opacity-30 dark:opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 40%, rgba(168,85,247,0.4), transparent 50%), radial-gradient(circle at 80% 60%, rgba(59,130,246,0.3), transparent 50%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative max-w-md text-center">
          <div className="mb-8 flex items-center justify-center gap-2.5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-500 shadow-xl shadow-purple-500/20">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="mb-4 text-4xl leading-tight font-bold tracking-tight">ReqPilot AI</h2>
          <p className="text-muted-foreground/80 text-lg leading-relaxed">
            The intelligent requirements management platform that helps teams ship better products,
            faster.
          </p>
          <div className="mt-16 grid grid-cols-3 gap-8">
            {[
              { value: '10x', label: 'Faster specs' },
              { value: '94%', label: 'Team efficiency' },
              { value: '24K+', label: 'AI generations' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-primary text-2xl font-bold tracking-tight sm:text-3xl">
                  {stat.value}
                </div>
                <div className="text-muted-foreground/60 mt-1.5 text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Link href="/" className="group flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 shadow-lg shadow-purple-500/20 transition-shadow duration-300 group-hover:shadow-purple-500/30">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                ReqPilot<span className="text-primary">AI</span>
              </span>
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
