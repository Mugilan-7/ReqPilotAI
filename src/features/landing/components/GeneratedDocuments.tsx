'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const documents = [
  {
    type: 'SRS Document',
    desc: 'Software Requirements Specification',
    pages: 24,
    format: 'PDF',
    color: 'from-purple-500/20 to-blue-500/10',
    border: 'border-purple-500/20',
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
      </svg>
    ),
  },
  {
    type: 'PRD',
    desc: 'Product Requirements Document',
    pages: 18,
    format: 'PDF',
    color: 'from-blue-500/20 to-cyan-500/10',
    border: 'border-blue-500/20',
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
  },
  {
    type: 'User Stories',
    desc: 'Agile story catalog with acceptance criteria',
    pages: 32,
    format: 'Markdown',
    color: 'from-emerald-500/20 to-teal-500/10',
    border: 'border-emerald-500/20',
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
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    type: 'API Specifications',
    desc: 'REST & GraphQL endpoint definitions',
    pages: 45,
    format: 'OpenAPI',
    color: 'from-amber-500/20 to-orange-500/10',
    border: 'border-amber-500/20',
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
  },
  {
    type: 'Test Plans',
    desc: 'Test cases, scenarios, and coverage matrix',
    pages: 38,
    format: 'JSON',
    color: 'from-pink-500/20 to-rose-500/10',
    border: 'border-pink-500/20',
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
        <polyline points="9 11 12 14 22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    type: 'Release Notes',
    desc: 'Changelog and version documentation',
    pages: 12,
    format: 'Markdown',
    color: 'from-indigo-500/20 to-violet-500/10',
    border: 'border-indigo-500/20',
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
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
]

export function GeneratedDocuments() {
  return (
    <section id="documents" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Production-ready{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              documents
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Export polished specifications in every format your workflow needs.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {documents.map((doc, i) => {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const cardRef = useRef<HTMLDivElement>(null)
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const mouseX = useMotionValue(0)
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const mouseY = useMotionValue(0)
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const tiltX = useSpring(0, { stiffness: 200, damping: 20 })
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const tiltY = useSpring(0, { stiffness: 200, damping: 20 })

            const handleMouseMove = (e: React.MouseEvent) => {
              if (!cardRef.current) return
              const rect = cardRef.current.getBoundingClientRect()
              const x = (e.clientX - rect.left) / rect.width - 0.5
              const y = (e.clientY - rect.top) / rect.height - 0.5
              tiltX.set(-y * 4)
              tiltY.set(x * 4)
              mouseX.set(e.clientX - rect.left)
              mouseY.set(e.clientY - rect.top)
            }

            const handleMouseLeave = () => {
              tiltX.set(0)
              tiltY.set(0)
            }

            return (
              <motion.div
                key={doc.type}
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                style={{ rotateX: tiltX, rotateY: tiltY, perspective: 800 }}
                className={`group relative overflow-hidden rounded-2xl border ${doc.border} bg-gradient-to-br ${doc.color} p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-purple-500/5 sm:p-6`}
              >
                <motion.div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(168,85,247,0.08), transparent 40%)`,
                  }}
                />
                <div className="relative z-10 mb-4 flex items-start justify-between">
                  <div className="bg-background/50 border-border/30 flex h-10 w-10 items-center justify-center rounded-xl border text-purple-400 transition-transform duration-300 group-hover:scale-110">
                    {doc.icon}
                  </div>
                  <span className="text-muted-foreground/30 border-border/20 rounded border px-2 py-0.5 font-mono text-[10px]">
                    {doc.format}
                  </span>
                </div>
                <h3 className="relative z-10 mb-1 text-base font-semibold tracking-tight">
                  {doc.type}
                </h3>
                <p className="text-muted-foreground/60 relative z-10 mb-4 text-xs">{doc.desc}</p>
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-muted-foreground/40 text-[10px]">{doc.pages} pages</span>
                  <button className="text-[10px] font-medium text-purple-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    Download →
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
