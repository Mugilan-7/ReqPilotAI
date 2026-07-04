'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const features = [
  {
    title: 'AI Requirement Analysis',
    desc: 'Describe features in natural language and get structured requirements, edge cases, and dependency mappings generated instantly by AI.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2a4 4 0 0 0-4 4v1H6a3 3 0 0 0 0 6h.5" />
        <path d="M12 2a4 4 0 0 1 4 4v1h2a3 3 0 0 1 0 6h-.5" />
        <path d="M6 13a3 3 0 0 0 3 3h1v4a2 2 0 0 0 2 2v-8" />
        <path d="M18 13a3 3 0 0 1-3 3h-1v4a2 2 0 0 1-2 2v-8" />
      </svg>
    ),
    gradient: 'from-purple-500/20 to-indigo-500/10',
    border: 'border-purple-500/20',
    glow: 'shadow-purple-500/10',
  },
  {
    title: 'Voice AI Meeting',
    desc: 'Record team meetings and get auto-generated requirements, action items, and summaries extracted from natural conversation.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>
    ),
    gradient: 'from-blue-500/20 to-cyan-500/10',
    border: 'border-blue-500/20',
    glow: 'shadow-blue-500/10',
  },
  {
    title: 'SRS Generator',
    desc: 'Generate comprehensive Software Requirements Specification documents with functional and non-functional requirements, constraints, and assumptions.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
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
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    gradient: 'from-emerald-500/20 to-teal-500/10',
    border: 'border-emerald-500/20',
    glow: 'shadow-emerald-500/10',
  },
  {
    title: 'Database Designer',
    desc: 'Automatically design database schemas, tables, relationships, and indexes based on your requirements and data models.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
    gradient: 'from-amber-500/20 to-orange-500/10',
    border: 'border-amber-500/20',
    glow: 'shadow-amber-500/10',
  },
  {
    title: 'REST API Generator',
    desc: 'Define your API endpoints, request/response schemas, and authentication flows — the AI generates complete OpenAPI specifications.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 3 21 3 21 8" />
        <line x1="4" y1="20" x2="21" y2="3" />
        <polyline points="21 16 21 21 16 21" />
        <line x1="15" y1="15" x2="21" y2="21" />
        <line x1="4" y1="4" x2="9" y2="9" />
      </svg>
    ),
    gradient: 'from-pink-500/20 to-rose-500/10',
    border: 'border-pink-500/20',
    glow: 'shadow-pink-500/10',
  },
  {
    title: 'Export Center',
    desc: 'Export requirements to Jira, Linear, Notion, or GitHub. Download as PDF, Markdown, or JSON. Share via secure links with your team.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    ),
    gradient: 'from-indigo-500/20 to-violet-500/10',
    border: 'border-indigo-500/20',
    glow: 'shadow-indigo-500/10',
  },
]

export function FeatureCards() {
  return (
    <section id="features" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Everything you need to{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              ship faster
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            From ideation to implementation — ReqPilot AI streamlines your requirements workflow.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {features.map((feature, i) => {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const cardRef = useRef<HTMLDivElement>(null)
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const tiltX = useSpring(0, { stiffness: 200, damping: 20 })
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const tiltY = useSpring(0, { stiffness: 200, damping: 20 })
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const glowX = useMotionValue(0)
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const glowY = useMotionValue(0)

            const handleMouseMove = (e: React.MouseEvent) => {
              if (!cardRef.current) return
              const rect = cardRef.current.getBoundingClientRect()
              const x = (e.clientX - rect.left) / rect.width - 0.5
              const y = (e.clientY - rect.top) / rect.height - 0.5
              tiltX.set(-y * 6)
              tiltY.set(x * 6)
              glowX.set(e.clientX - rect.left)
              glowY.set(e.clientY - rect.top)
            }

            const handleMouseLeave = () => {
              tiltX.set(0)
              tiltY.set(0)
            }

            return (
              <motion.div
                key={feature.title}
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{ rotateX: tiltX, rotateY: tiltY, perspective: 800 }}
                className={`group relative rounded-3xl border-2 ${feature.border} bg-gradient-to-br ${feature.gradient} p-6 backdrop-blur-2xl hover:border-purple-500/40 hover:shadow-2xl sm:p-7 ${feature.glow} cursor-default overflow-hidden transition-all duration-400`}
              >
                <motion.div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(400px circle at ${glowX}px ${glowY}px, rgba(168,85,247,0.08), transparent 40%)`,
                  }}
                />
                <div className="bg-background/40 mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 text-purple-400 shadow-md backdrop-blur-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                  {feature.icon}
                </div>
                <h3 className="text-foreground/90 relative z-10 mb-2 text-base font-bold tracking-tight sm:text-lg">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground/65 relative z-10 text-sm leading-relaxed">
                  {feature.desc}
                </p>
                <div className="relative z-10 mt-4 flex items-center gap-1.5 text-xs text-purple-400/50 transition-colors duration-300 group-hover:text-purple-400/80">
                  <span>Learn more</span>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
