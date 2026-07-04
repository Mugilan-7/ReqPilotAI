'use client'

import { useRef, useState } from 'react'
import { motion, useSpring } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { TypingAnimation } from './TypingAnimation'
import { CountUp } from './CountUp'

const stats = [
  { label: 'Projects Generated', end: 45200, suffix: '+' },
  { label: 'SRS Generated', end: 182000, suffix: '+' },
  { label: 'API Designs', end: 34200, suffix: '+' },
  { label: 'Diagrams Generated', end: 89100, suffix: '+' },
]

function FloatingCard({
  label,
  icon,
  className,
  delay = 0,
}: {
  label: string
  icon: React.ReactNode
  className: string
  delay?: number
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const rotateX = useSpring(0, { stiffness: 200, damping: 20 })
  const rotateY = useSpring(0, { stiffness: 200, damping: 20 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    rotateX.set(-y * 8)
    rotateY.set(x * 8)
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.5 + delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute z-20 ${className}`}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY }}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4 + delay, repeat: Infinity, ease: 'easeInOut', delay: delay * 2 }}
        className="group cursor-default"
      >
        <div
          className="flex items-center gap-2.5 rounded-2xl border border-purple-500/20 bg-purple-500/10 px-4 py-3 shadow-xl shadow-purple-500/5 backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-purple-500/40 hover:bg-purple-500/20 hover:shadow-purple-500/20"
          style={{ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-400">
            {icon}
          </div>
          <span className="text-sm font-medium whitespace-nowrap text-purple-300">{label}</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

const sidebarItems = [
  { label: 'Dashboard', icon: 'D', active: true },
  { label: 'Projects', icon: 'P' },
  { label: 'Analytics', icon: 'A' },
  { label: 'AI Chat', icon: 'C' },
  { label: 'Documents', icon: 'D' },
  { label: 'Templates', icon: 'T' },
]

const analyticsCards = [
  {
    label: 'Active Projects',
    value: '12',
    change: '+3',
    color: 'from-purple-500/20 to-purple-600/10',
  },
  { label: 'Open Tasks', value: '48', change: '+12', color: 'from-blue-500/20 to-blue-600/10' },
  {
    label: 'Sprint Velocity',
    value: '94%',
    change: '+5%',
    color: 'from-emerald-500/20 to-emerald-600/10',
  },
  { label: 'Team Members', value: '8', change: '+2', color: 'from-amber-500/20 to-amber-600/10' },
]

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([])
  const rippleId = useRef(0)

  const handleRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = ++rippleId.current
    setRipples((prev) => [...prev, { x, y, id }])
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 1000)
  }

  return (
    <section
      id="home"
      className="relative z-10 flex min-h-screen items-center overflow-hidden pt-32 pb-20 sm:pt-36 sm:pb-32 lg:pt-44"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-16 lg:flex-row lg:items-center lg:gap-8">
          {/* LEFT COLUMN — 45% */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full shrink-0 lg:w-[45%]"
          >
            <h1 className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-[56px] xl:text-6xl">
              Turn Software Ideas Into
              <br />
              <motion.span
                className="inline-block bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                style={{ backgroundSize: '200% 200%' }}
              >
                Professional Project Blueprints
              </motion.span>
            </h1>

            <div className="mt-6 h-10">
              <span className="text-muted-foreground/60 inline-flex items-center gap-2 text-xl font-medium sm:text-2xl">
                <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text font-bold text-transparent">
                  AI Powered
                </span>
                <span className="w-52">
                  <TypingAnimation />
                </span>
              </span>
            </div>

            <p className="text-muted-foreground/70 mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
              ReqPilot AI transforms your product ideas into comprehensive, production-ready
              specifications. Describe features in plain English and get structured requirements,
              user stories, and technical blueprints — instantly.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <span className="relative inline-block">
                <Button
                  variant="gradient"
                  size="lg"
                  magnetic
                  className="h-12 gap-2.5 overflow-hidden rounded-xl px-6 text-base shadow-lg shadow-purple-500/20 transition-all duration-300 hover:shadow-purple-500/30"
                  onClick={(e) => {
                    handleRipple(e)
                    router.push('/dashboard/create-project')
                  }}
                >
                  <span className="relative z-10 flex items-center gap-2.5">
                    Start Building
                    <ArrowRight className="h-4 w-4" />
                  </span>
                  {ripples.map((r) => (
                    <span
                      key={r.id}
                      className="animate-ripple pointer-events-none absolute rounded-full bg-white/20"
                      style={{
                        left: r.x - 10,
                        top: r.y - 10,
                        width: 20,
                        height: 20,
                      }}
                    />
                  ))}
                </Button>
              </span>
              <Button
                variant="outline"
                size="lg"
                magnetic
                className="h-12 gap-2.5 rounded-xl border-2 px-6 text-base transition-all duration-300"
                onClick={() => {
                  const el = document.getElementById('dashboard')
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                <Play className="h-4 w-4" />
                Watch Demo
              </Button>
              <a
                href="https://github.com/anomalyco/ReqPilotAI"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="ghost"
                  size="lg"
                  className="h-12 gap-2.5 rounded-xl px-5 text-base transition-all duration-300 hover:scale-[1.02]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                  GitHub
                </Button>
              </a>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <div className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
                    <CountUp end={stat.end} suffix={stat.suffix} />
                  </div>
                  <div className="text-muted-foreground/60 mt-0.5 text-xs sm:text-sm">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT COLUMN — 55% */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full lg:w-[55%]"
          >
            <div className="relative" style={{ minHeight: '520px' }}>
              {/* Floating Cards around Dashboard */}
              <FloatingCard
                label="Database Schema"
                delay={0}
                className="-top-4 -left-3 lg:-top-6 lg:-left-4"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  </svg>
                }
              />
              <FloatingCard
                label="ER Diagram"
                delay={0.15}
                className="-top-2 -right-3 lg:-top-4 lg:-right-4"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                }
              />
              <FloatingCard
                label="REST API"
                delay={0.3}
                className="-right-2 -bottom-2 lg:-right-4 lg:-bottom-4"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="16 3 21 3 21 8" />
                    <line x1="4" y1="20" x2="21" y2="3" />
                    <polyline points="21 16 21 21 16 21" />
                    <line x1="15" y1="15" x2="21" y2="21" />
                    <line x1="4" y1="4" x2="9" y2="9" />
                  </svg>
                }
              />
              <FloatingCard
                label="Use Cases"
                delay={0.45}
                className="-bottom-1 -left-3 lg:-bottom-3 lg:-left-4"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                }
              />

              {/* Animated Connections SVG */}
              <svg
                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                viewBox="0 0 600 520"
                preserveAspectRatio="none"
              >
                <motion.line
                  x1="5%"
                  y1="8%"
                  x2="50%"
                  y2="50%"
                  stroke="url(#grad1)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.3 }}
                  transition={{ duration: 1.5, delay: 2.2 }}
                />
                <motion.line
                  x1="95%"
                  y1="8%"
                  x2="50%"
                  y2="50%"
                  stroke="url(#grad1)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.3 }}
                  transition={{ duration: 1.5, delay: 2.4 }}
                />
                <motion.line
                  x1="95%"
                  y1="88%"
                  x2="50%"
                  y2="50%"
                  stroke="url(#grad1)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.3 }}
                  transition={{ duration: 1.5, delay: 2.6 }}
                />
                <motion.line
                  x1="5%"
                  y1="88%"
                  x2="50%"
                  y2="50%"
                  stroke="url(#grad1)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.3 }}
                  transition={{ duration: 1.5, delay: 2.8 }}
                />
                <defs>
                  <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Main Glass Dashboard */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-15 overflow-hidden rounded-2xl border border-purple-500/20 bg-purple-950/20 shadow-2xl shadow-purple-500/10 backdrop-blur-2xl transition-all duration-500 hover:border-purple-500/30"
              >
                {/* Dashboard Inner Layout */}
                <div className="flex" style={{ minHeight: '460px' }}>
                  {/* Sidebar */}
                  <div className="flex w-14 shrink-0 flex-col items-center gap-3 border-r border-purple-500/10 bg-purple-950/40 py-4 sm:w-16">
                    {sidebarItems.map((item, i) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1 + i * 0.08, duration: 0.4 }}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 hover:scale-110 sm:h-10 sm:w-10 ${
                          item.active
                            ? 'bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30'
                            : 'text-muted-foreground/40 hover:text-muted-foreground hover:bg-purple-500/10'
                        }`}
                      >
                        {item.icon}
                      </motion.div>
                    ))}
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 space-y-4 p-4 sm:p-5">
                    {/* Dashboard Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-foreground/90 text-sm font-semibold">Dashboard</h3>
                        <p className="text-muted-foreground/40 text-[10px] sm:text-xs">
                          Welcome back, Alex
                        </p>
                      </div>
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-[10px] font-bold text-white">
                        A
                      </div>
                    </div>

                    {/* Analytics Cards */}
                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                      {analyticsCards.map((card, i) => (
                        <motion.div
                          key={card.label}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 1.3 + i * 0.1, duration: 0.4 }}
                          className="rounded-xl border border-purple-500/10 bg-gradient-to-br from-purple-500/5 to-blue-500/5 p-3 transition-all duration-300 hover:scale-[1.02] hover:border-purple-500/20 hover:from-purple-500/10 hover:to-blue-500/10"
                        >
                          <p className="text-muted-foreground/50 text-[10px] font-medium">
                            {card.label}
                          </p>
                          <p className="text-foreground/90 mt-0.5 text-lg font-bold sm:text-xl">
                            {card.value}
                          </p>
                          <p className="text-[10px] text-emerald-400/70">{card.change} this week</p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Bottom Row: AI Chat + Recent Activity */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* AI Chat Widget */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.8, duration: 0.4 }}
                        className="rounded-xl border border-purple-500/10 bg-purple-500/5 p-3 transition-all duration-300 hover:border-purple-500/20"
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500" />
                          </span>
                          <span className="text-xs font-semibold text-purple-400">
                            AI Assistant
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="text-muted-foreground/70 rounded-lg bg-purple-500/10 px-3 py-2 text-[10px] sm:text-xs">
                            I need a user authentication module
                          </div>
                          <div className="ml-4 rounded-lg bg-purple-500/20 px-3 py-2 text-[10px] text-purple-300 sm:text-xs">
                            Generating requirements... Done. 12 user stories created.
                          </div>
                        </div>
                        <div className="mt-2 flex gap-1">
                          {['SRS', 'API', 'Schema'].map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-purple-500/10 bg-purple-500/10 px-1.5 py-0.5 font-mono text-[8px] text-purple-400/60"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </motion.div>

                      {/* Recent Projects / Activity Timeline */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2, duration: 0.4 }}
                        className="rounded-xl border border-purple-500/10 bg-purple-500/5 p-3 transition-all duration-300 hover:border-purple-500/20"
                      >
                        <h4 className="text-foreground/80 mb-2 text-xs font-semibold">
                          Recent Projects
                        </h4>
                        <div className="space-y-2">
                          {[
                            { name: 'Web App Redesign', status: 'In Progress' },
                            { name: 'Mobile API v2', status: 'Review' },
                            { name: 'Auth Module', status: 'Done' },
                          ].map((project, i) => (
                            <motion.div
                              key={project.name}
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 2.2 + i * 0.1, duration: 0.3 }}
                              className="-mx-1.5 flex items-center justify-between rounded border-b border-purple-500/5 px-1.5 py-1.5 transition-colors last:border-0 hover:bg-purple-500/5"
                            >
                              <span className="text-muted-foreground/70 text-[10px] sm:text-xs">
                                {project.name}
                              </span>
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[8px] font-medium sm:text-[10px] ${
                                  project.status === 'Done'
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : project.status === 'Review'
                                      ? 'bg-amber-500/10 text-amber-400'
                                      : 'bg-blue-500/10 text-blue-400'
                                }`}
                              >
                                {project.status}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </div>

                    {/* Activity Timeline */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 2.4, duration: 0.4 }}
                      className="rounded-xl border border-purple-500/10 bg-purple-500/5 p-3 transition-all duration-300 hover:border-purple-500/20"
                    >
                      <h4 className="text-foreground/80 mb-2 text-xs font-semibold">
                        Activity Timeline
                      </h4>
                      <div className="text-muted-foreground/50 flex items-center gap-4 text-[10px] sm:text-xs">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                          <span>Requirements generated</span>
                          <span className="text-muted-foreground/30">2m ago</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                          <span>API spec exported</span>
                          <span className="text-muted-foreground/30">15m ago</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          <span>Team joined</span>
                          <span className="text-muted-foreground/30">1h ago</span>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
