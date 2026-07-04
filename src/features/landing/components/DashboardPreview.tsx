'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

const sidebarItems = [
  { label: 'Dashboard', icon: 'D', active: true },
  { label: 'Projects', icon: 'P' },
  { label: 'AI Chat', icon: 'C' },
  { label: 'AI Meeting', icon: 'M' },
  { label: 'Documents', icon: 'F' },
  { label: 'Diagrams', icon: 'G' },
  { label: 'Database', icon: 'B' },
  { label: 'API', icon: 'A' },
  { label: 'Settings', icon: 'S' },
]

const analyticsCards = [
  {
    label: 'Active Projects',
    value: '12',
    change: '+3',
    direction: 'up',
    bars: [40, 65, 50, 80, 70, 90, 75],
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    label: 'Requirements',
    value: '1,284',
    change: '+156',
    direction: 'up',
    bars: [50, 75, 60, 95, 80, 100, 85],
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    label: 'Team Members',
    value: '8',
    change: '+2',
    direction: 'up',
    bars: [30, 45, 40, 55, 60, 50, 70],
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    label: 'Sprint Velocity',
    value: '94%',
    change: '+5%',
    direction: 'up',
    bars: [60, 78, 70, 85, 90, 88, 94],
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
]

function MiniChart({ bars, delay }: { bars: number[]; delay: number }) {
  return (
    <div className="mt-2 flex h-8 items-end gap-[2px]">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: delay + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="w-[7px] rounded-sm bg-gradient-to-t from-purple-500/40 to-purple-400/20 sm:w-[9px]"
          style={{ minHeight: '4px' }}
        />
      ))}
    </div>
  )
}

const projects = [
  {
    name: 'Web App Redesign',
    status: 'Active',
    progress: 75,
    members: 4,
    color: 'from-purple-500 to-blue-500',
    initials: 'WA',
  },
  {
    name: 'Mobile API v2',
    status: 'Active',
    progress: 45,
    members: 3,
    color: 'from-blue-500 to-cyan-500',
    initials: 'MA',
  },
  {
    name: 'Auth Module',
    status: 'Review',
    progress: 90,
    members: 2,
    color: 'from-emerald-500 to-teal-500',
    initials: 'AM',
  },
  {
    name: 'Dashboard Analytics',
    status: 'Planning',
    progress: 15,
    members: 5,
    color: 'from-amber-500 to-orange-500',
    initials: 'DA',
  },
]

const chatMessages = [
  { role: 'user', text: 'Generate requirements for a user notification system' },
  {
    role: 'assistant',
    text: "I'll create comprehensive requirements for your notification system. This includes email, push, and in-app notifications with preference management.",
  },
  { role: 'user', text: 'Add real-time delivery tracking' },
  {
    role: 'assistant',
    text: 'Added. 12 user stories created with real-time delivery tracking, read receipts, and delivery analytics.',
  },
]

function TypingDots() {
  return (
    <span className="ml-1 inline-flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1 w-1 rounded-full bg-purple-400"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  )
}

function NotificationPopup() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 4000)
    const t2 = setTimeout(() => setVisible(false), 7000)
    const interval = setInterval(() => {
      setVisible(true)
      setTimeout(() => setVisible(false), 3000)
    }, 12000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearInterval(interval)
    }
  }, [])
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: 50, y: -20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 50, y: -20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="absolute top-12 right-0 z-30 w-64 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-950/90 to-blue-950/90 p-4 shadow-2xl shadow-purple-500/20 backdrop-blur-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 text-white">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="text-foreground/90 text-xs font-semibold">Requirements Generated</p>
              <p className="text-muted-foreground/60 mt-0.5 text-[10px]">
                Auth module — 12 user stories created
              </p>
              <p className="text-muted-foreground/30 mt-1 text-[9px]">Just now</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const timeline = [
  { event: 'Requirements generated for Auth Module', time: '2m ago', color: 'bg-purple-400' },
  { event: 'SRS document exported to PDF', time: '15m ago', color: 'bg-blue-400' },
  { event: 'API spec v2 pushed to GitHub', time: '28m ago', color: 'bg-emerald-400' },
  { event: 'New team member joined', time: '1h ago', color: 'bg-amber-400' },
  { event: 'Sprint 8 planning completed', time: '2h ago', color: 'bg-pink-400' },
]

const docProgress = [
  { name: 'SRS Document', progress: 100, status: 'Complete' },
  { name: 'API Spec', progress: 65, status: 'In Progress' },
  { name: 'ER Diagram', progress: 40, status: 'Draft' },
]

function LiveCounter() {
  const [count, setCount] = useState(28)
  useEffect(() => {
    const interval = setInterval(
      () => {
        setCount((c) => c + Math.floor(Math.random() * 3) + 1)
      },
      5000 + Math.random() * 5000,
    )
    return () => clearInterval(interval)
  }, [])
  return (
    <motion.span
      key={count}
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {count}
    </motion.span>
  )
}

export function DashboardPreview() {
  return (
    <section id="dashboard" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 text-center sm:mb-16"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Your{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              command center
            </span>{' '}
            for requirements
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Everything you need to manage projects, track progress, and ship faster.
          </p>
        </motion.div>

        {/* Floating Glass Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          animate={{ y: [0, -6, 0] }}
          className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-950/30 via-purple-900/20 to-blue-950/30 shadow-2xl shadow-purple-500/20 backdrop-blur-2xl transition-all duration-700 hover:border-purple-500/30 hover:shadow-purple-500/30"
        >
          <motion.div
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.02) 100%)',
            }}
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="flex">
            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex w-16 shrink-0 flex-col items-center gap-1 border-r border-purple-500/10 bg-black/30 py-5 backdrop-blur-xl sm:w-20"
            >
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 text-xs font-bold text-white shadow-lg shadow-purple-500/30">
                R
              </div>

              {sidebarItems.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.04, duration: 0.3 }}
                  className={cn(
                    'flex h-10 w-10 cursor-default items-center justify-center rounded-2xl text-xs font-bold transition-all duration-300 sm:h-11 sm:w-11',
                    item.active
                      ? 'scale-105 bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-muted-foreground/40 hover:text-muted-foreground/70 hover:scale-105 hover:bg-purple-500/10',
                  )}
                  title={item.label}
                >
                  {item.icon}
                </motion.div>
              ))}

              <div className="flex-1" />
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 text-[10px] font-bold text-white shadow-lg">
                SC
              </div>
            </motion.div>

            {/* Main Content */}
            <div className="min-w-0 flex-1 space-y-5 p-5 sm:p-6 lg:space-y-6 lg:p-8">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="flex items-center justify-between"
              >
                <div>
                  <h2 className="text-foreground/90 text-base font-bold sm:text-lg">Dashboard</h2>
                  <p className="text-muted-foreground/40 text-xs sm:text-sm">Welcome back, Sarah</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden h-8 items-center gap-1.5 rounded-xl border border-purple-500/20 bg-purple-500/10 px-3 text-[10px] font-medium text-purple-400 sm:flex">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>
                    All systems operational
                  </div>
                  <div className="relative">
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400 sm:h-9 sm:w-9">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                      <motion.span
                        className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-500"
                        animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </div>
                    <NotificationPopup />
                  </div>
                </div>
              </motion.div>

              {/* Analytics Cards with Mini Charts */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {analyticsCards.map((card, i) => (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.06, duration: 0.4 }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="rounded-2xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.06] to-blue-500/[0.04] p-4 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/30 hover:from-purple-500/[0.1] hover:to-blue-500/[0.06] hover:shadow-lg hover:shadow-purple-500/10 sm:rounded-3xl sm:p-5"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-purple-500/10 bg-gradient-to-br from-purple-500/15 to-blue-500/15 text-purple-400">
                        {card.icon}
                      </div>
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                          card.direction === 'up'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-red-500/10 text-red-400',
                        )}
                      >
                        {card.change}
                      </span>
                    </div>
                    <p className="text-foreground/90 text-lg font-bold sm:text-xl">{card.value}</p>
                    <p className="text-muted-foreground/50 text-[10px] sm:text-xs">{card.label}</p>
                    <MiniChart bars={card.bars} delay={0.4 + i * 0.06 + 0.3} />
                  </motion.div>
                ))}
              </div>

              {/* Middle Row: Recent Projects + AI Assistant + Document Progress */}
              <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
                {/* Recent Projects */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className="rounded-2xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.04] to-blue-500/[0.02] p-5 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/25 hover:shadow-lg hover:shadow-purple-500/10 sm:rounded-3xl sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-foreground/80 text-sm font-bold">Recent Projects</h3>
                    <button className="text-[10px] font-medium text-purple-400/60 transition-colors hover:text-purple-400">
                      View All →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {projects.map((project, i) => (
                      <motion.div
                        key={project.name}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.7 + i * 0.08, duration: 0.3 }}
                        whileHover={{ x: 4 }}
                        className="group cursor-default rounded-2xl border border-purple-500/10 bg-purple-500/[0.02] p-3.5 transition-all duration-300 hover:border-purple-500/20 hover:bg-purple-500/[0.06] sm:p-4"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={`h-8 w-8 rounded-xl bg-gradient-to-br ${project.color} flex items-center justify-center text-[9px] font-bold text-white shadow-sm`}
                            >
                              {project.initials}
                            </div>
                            <div>
                              <p className="text-foreground/85 text-xs font-semibold sm:text-sm">
                                {project.name}
                              </p>
                              <div className="text-muted-foreground/40 mt-0.5 flex items-center gap-1.5 text-[9px] sm:text-[10px]">
                                <span>{project.members} members</span>
                                <span>·</span>
                                <span
                                  className={cn(
                                    project.status === 'Active' && 'text-emerald-400/70',
                                    project.status === 'Review' && 'text-amber-400/70',
                                    project.status === 'Planning' && 'text-blue-400/70',
                                  )}
                                >
                                  {project.status}
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className="text-muted-foreground/30 font-mono text-[10px] sm:text-xs">
                            {project.progress}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-purple-500/10">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${project.progress}%` }}
                            viewport={{ once: true }}
                            transition={{
                              duration: 1,
                              delay: 0.9 + i * 0.1,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className={`h-full rounded-full bg-gradient-to-r ${project.color} shadow-sm`}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* AI Assistant */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.7 }}
                  className="flex flex-col rounded-2xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.04] to-blue-500/[0.02] p-5 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/25 hover:shadow-lg hover:shadow-purple-500/10 sm:rounded-3xl sm:p-6"
                >
                  <div className="mb-4 flex items-center gap-2.5">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500" />
                    </span>
                    <h3 className="text-foreground/80 text-sm font-bold">AI Assistant</h3>
                    <span className="rounded border border-purple-500/15 px-1.5 py-0.5 font-mono text-[9px] text-purple-400/50">
                      GPT-4
                    </span>
                  </div>

                  <div className="mb-4 flex-1 space-y-3">
                    {chatMessages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 5 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.9 + i * 0.1, duration: 0.3 }}
                        className={cn(
                          'rounded-2xl px-4 py-2.5 text-[10px] leading-relaxed sm:text-xs',
                          msg.role === 'user'
                            ? 'text-muted-foreground/80 ml-8 border border-purple-500/10 bg-purple-500/10'
                            : 'mr-8 border border-purple-500/5 bg-gradient-to-r from-purple-500/5 to-blue-500/5 text-purple-300/80',
                        )}
                      >
                        {msg.text}
                      </motion.div>
                    ))}
                  </div>

                  <div className="relative flex items-center gap-2 rounded-2xl border border-purple-500/15 bg-purple-500/[0.03] px-4 py-2.5 transition-colors hover:border-purple-500/25">
                    <div className="text-muted-foreground/40 flex items-center gap-1.5 text-[10px]">
                      <TypingDots />
                      <span>AI is analyzing requirements</span>
                    </div>
                    <div className="ml-auto flex h-5 w-5 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                      <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                      </svg>
                    </div>
                  </div>
                </motion.div>

                {/* Document Generation Progress */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                  className="rounded-2xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.04] to-blue-500/[0.02] p-5 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/25 hover:shadow-lg hover:shadow-purple-500/10 sm:rounded-3xl sm:p-6"
                >
                  <h3 className="text-foreground/80 mb-4 text-sm font-bold">Document Generation</h3>
                  <div className="space-y-4">
                    {docProgress.map((doc, i) => (
                      <motion.div
                        key={doc.name}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 1 + i * 0.08, duration: 0.3 }}
                      >
                        <div className="mb-1.5 flex items-center justify-between">
                          <span className="text-foreground/70 text-[10px] font-medium sm:text-xs">
                            {doc.name}
                          </span>
                          <span
                            className={cn(
                              'rounded-full px-1.5 py-0.5 text-[9px] font-medium',
                              doc.status === 'Complete' && 'bg-emerald-500/10 text-emerald-400',
                              doc.status === 'In Progress' && 'bg-blue-500/10 text-blue-400',
                              doc.status === 'Draft' && 'bg-amber-500/10 text-amber-400',
                            )}
                          >
                            {doc.status}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-purple-500/10">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${doc.progress}%` }}
                            viewport={{ once: true }}
                            transition={{
                              duration: 1,
                              delay: 1.1 + i * 0.1,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 shadow-sm"
                          />
                        </div>
                        <span className="text-muted-foreground/40 mt-0.5 block text-[9px]">
                          {doc.progress}%
                        </span>
                      </motion.div>
                    ))}
                  </div>
                  <div className="text-muted-foreground/50 mt-4 flex items-center justify-between border-t border-purple-500/10 pt-4 text-[10px]">
                    <span>Total documents</span>
                    <span className="text-foreground/70 font-medium">12 generated today</span>
                  </div>
                </motion.div>
              </div>

              {/* Activity Timeline */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 1 }}
                className="rounded-2xl border border-purple-500/10 bg-purple-500/[0.02] px-5 py-4 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/20 sm:rounded-3xl sm:px-8"
              >
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  {timeline.map((item, i) => (
                    <motion.div
                      key={item.event}
                      initial={{ opacity: 0, y: 5 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 1.1 + i * 0.04, duration: 0.3 }}
                      className="flex items-center gap-2"
                    >
                      <div className={`h-1.5 w-1.5 rounded-full ${item.color} shrink-0`} />
                      <span className="text-muted-foreground/60 max-w-[160px] truncate text-[10px] sm:max-w-[200px] sm:text-xs">
                        {item.event}
                      </span>
                      <span className="text-muted-foreground/30 shrink-0 text-[9px]">
                        {item.time}
                      </span>
                      {i < timeline.length - 1 && (
                        <div className="hidden h-px w-4 bg-purple-500/10 sm:block" />
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Bottom Stats Bar */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 1.2 }}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-500/10 bg-purple-500/[0.02] px-5 py-4 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/20 sm:rounded-3xl sm:px-8"
              >
                {[
                  { label: 'Total Projects', value: '12' },
                  { label: 'Active Sprint', value: 'Sprint 8' },
                  { label: 'Completion Rate', value: '94%' },
                  { label: 'Generated Today', value: '', live: true },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 5 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.3 + i * 0.04, duration: 0.3 }}
                    className="text-center"
                  >
                    <p className="text-foreground/80 text-sm font-bold sm:text-base">
                      {stat.live ? <LiveCounter /> : stat.value}
                    </p>
                    <p className="text-muted-foreground/40 mt-0.5 text-[9px] sm:text-[10px]">
                      {stat.label}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
