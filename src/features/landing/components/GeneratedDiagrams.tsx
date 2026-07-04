'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const diagrams = [
  {
    title: 'Entity-Relationship Diagram',
    desc: 'Database schema visualization with relationships and cardinality',
    nodes: 8,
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
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    ),
    preview: (
      <svg viewBox="0 0 200 120" className="h-24 w-full" fill="none">
        <rect
          x="10"
          y="10"
          width="50"
          height="30"
          rx="4"
          className="fill-purple-500/20 stroke-purple-500/30"
          strokeWidth="1"
        />
        <rect
          x="140"
          y="10"
          width="50"
          height="30"
          rx="4"
          className="fill-blue-500/20 stroke-blue-500/30"
          strokeWidth="1"
        />
        <rect
          x="75"
          y="60"
          width="50"
          height="30"
          rx="4"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <rect
          x="10"
          y="80"
          width="50"
          height="30"
          rx="4"
          className="fill-amber-500/20 stroke-amber-500/30"
          strokeWidth="1"
        />
        <rect
          x="140"
          y="80"
          width="50"
          height="30"
          rx="4"
          className="fill-pink-500/20 stroke-pink-500/30"
          strokeWidth="1"
        />
        <line
          x1="60"
          y1="25"
          x2="140"
          y2="25"
          className="stroke-purple-500/30"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="60"
          y1="25"
          x2="100"
          y2="60"
          className="stroke-purple-500/20"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <line
          x1="125"
          y1="75"
          x2="140"
          y2="95"
          className="stroke-purple-500/20"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <line
          x1="60"
          y1="95"
          x2="140"
          y2="95"
          className="stroke-purple-500/30"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle cx="60" cy="25" r="2" className="fill-purple-400" />
        <circle cx="140" cy="25" r="2" className="fill-purple-400" />
        <circle cx="100" cy="75" r="2" className="fill-emerald-400" />
        <circle cx="60" cy="95" r="2" className="fill-amber-400" />
        <circle cx="140" cy="95" r="2" className="fill-pink-400" />
      </svg>
    ),
  },
  {
    title: 'System Architecture',
    desc: 'Microservices, APIs, and data flow architecture diagram',
    nodes: 12,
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
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    preview: (
      <svg viewBox="0 0 200 120" className="h-24 w-full" fill="none">
        <rect
          x="70"
          y="5"
          width="60"
          height="25"
          rx="4"
          className="fill-purple-500/20 stroke-purple-500/30"
          strokeWidth="1"
        />
        <rect
          x="10"
          y="45"
          width="50"
          height="25"
          rx="4"
          className="fill-blue-500/20 stroke-blue-500/30"
          strokeWidth="1"
        />
        <rect
          x="140"
          y="45"
          width="50"
          height="25"
          rx="4"
          className="fill-blue-500/20 stroke-blue-500/30"
          strokeWidth="1"
        />
        <rect
          x="10"
          y="85"
          width="50"
          height="25"
          rx="4"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <rect
          x="140"
          y="85"
          width="50"
          height="25"
          rx="4"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <line x1="100" y1="30" x2="60" y2="45" className="stroke-purple-500/30" strokeWidth="1" />
        <line x1="100" y1="30" x2="140" y2="45" className="stroke-purple-500/30" strokeWidth="1" />
        <line x1="60" y1="70" x2="35" y2="85" className="stroke-blue-500/30" strokeWidth="1" />
        <line x1="140" y1="70" x2="165" y2="85" className="stroke-blue-500/30" strokeWidth="1" />
        <circle cx="100" cy="30" r="2" className="fill-purple-400" />
        <circle cx="60" cy="57" r="2" className="fill-blue-400" />
        <circle cx="140" cy="57" r="2" className="fill-blue-400" />
        <circle cx="35" cy="97" r="2" className="fill-emerald-400" />
        <circle cx="165" cy="97" r="2" className="fill-emerald-400" />
      </svg>
    ),
  },
  {
    title: 'Flowchart',
    desc: 'Process flows, decision trees, and workflow diagrams',
    nodes: 15,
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
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    preview: (
      <svg viewBox="0 0 200 120" className="h-24 w-full" fill="none">
        <rect
          x="65"
          y="5"
          width="70"
          height="25"
          rx="12"
          className="fill-purple-500/20 stroke-purple-500/30"
          strokeWidth="1"
        />
        <polygon
          points="100,40 80,55 100,70 120,55"
          className="fill-amber-500/20 stroke-amber-500/30"
          strokeWidth="1"
        />
        <rect
          x="65"
          y="80"
          width="70"
          height="25"
          rx="4"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <rect
          x="10"
          y="40"
          width="35"
          height="25"
          rx="4"
          className="fill-red-500/20 stroke-red-500/30"
          strokeWidth="1"
        />
        <rect
          x="155"
          y="40"
          width="35"
          height="25"
          rx="4"
          className="fill-blue-500/20 stroke-blue-500/30"
          strokeWidth="1"
        />
        <line x1="100" y1="30" x2="100" y2="40" className="stroke-purple-500/30" strokeWidth="1" />
        <line x1="80" y1="55" x2="45" y2="52" className="stroke-amber-500/30" strokeWidth="1" />
        <line x1="120" y1="55" x2="155" y2="52" className="stroke-amber-500/30" strokeWidth="1" />
        <line x1="100" y1="70" x2="100" y2="80" className="stroke-amber-500/30" strokeWidth="1" />
        <circle cx="100" cy="30" r="2" className="fill-purple-400" />
        <circle cx="100" cy="40" r="2" className="fill-amber-400" />
        <circle cx="45" cy="52" r="2" className="fill-red-400" />
        <circle cx="155" cy="52" r="2" className="fill-blue-400" />
        <circle cx="100" cy="92" r="2" className="fill-emerald-400" />
      </svg>
    ),
  },
  {
    title: 'Use Case Diagram',
    desc: 'Actor-system interactions and feature boundaries',
    nodes: 10,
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
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    preview: (
      <svg viewBox="0 0 200 120" className="h-24 w-full" fill="none">
        <ellipse
          cx="30"
          cy="55"
          rx="20"
          ry="25"
          className="fill-purple-500/20 stroke-purple-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="100"
          cy="55"
          rx="45"
          ry="35"
          className="fill-blue-500/10 stroke-blue-500/20"
          strokeWidth="1"
        />
        <ellipse
          cx="175"
          cy="55"
          rx="20"
          ry="25"
          className="fill-purple-500/20 stroke-purple-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="60"
          cy="20"
          rx="15"
          ry="8"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="140"
          cy="20"
          rx="15"
          ry="8"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="60"
          cy="90"
          rx="15"
          ry="8"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="140"
          cy="90"
          rx="15"
          ry="8"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <line x1="50" y1="55" x2="55" y2="55" className="stroke-purple-500/30" strokeWidth="1" />
        <line x1="145" y1="55" x2="155" y2="55" className="stroke-purple-500/30" strokeWidth="1" />
        <line x1="60" y1="28" x2="60" y2="40" className="stroke-emerald-500/30" strokeWidth="1" />
        <line x1="140" y1="28" x2="140" y2="40" className="stroke-emerald-500/30" strokeWidth="1" />
        <line x1="60" y1="72" x2="60" y2="82" className="stroke-emerald-500/30" strokeWidth="1" />
        <line x1="140" y1="72" x2="140" y2="82" className="stroke-emerald-500/30" strokeWidth="1" />
      </svg>
    ),
  },
  {
    title: 'Sequence Diagram',
    desc: 'Interaction flows between components over time',
    nodes: 14,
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
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    preview: (
      <svg viewBox="0 0 200 120" className="h-24 w-full" fill="none">
        <line
          x1="30"
          y1="10"
          x2="30"
          y2="110"
          className="stroke-purple-500/30"
          strokeWidth="1"
          strokeDasharray="4 2"
        />
        <line
          x1="100"
          y1="10"
          x2="100"
          y2="110"
          className="stroke-blue-500/30"
          strokeWidth="1"
          strokeDasharray="4 2"
        />
        <line
          x1="170"
          y1="10"
          x2="170"
          y2="110"
          className="stroke-emerald-500/30"
          strokeWidth="1"
          strokeDasharray="4 2"
        />
        <line x1="30" y1="25" x2="95" y2="25" className="stroke-purple-500/40" strokeWidth="1.5" />
        <polygon points="95,21 100,25 95,29" className="fill-purple-400" />
        <line x1="30" y1="45" x2="165" y2="45" className="stroke-blue-500/40" strokeWidth="1.5" />
        <polygon points="165,41 170,45 165,49" className="fill-blue-400" />
        <line
          x1="100"
          y1="65"
          x2="165"
          y2="65"
          className="stroke-emerald-500/40"
          strokeWidth="1.5"
        />
        <polygon points="165,61 170,65 165,69" className="fill-emerald-400" />
        <rect x="22" y="12" width="16" height="8" rx="2" className="fill-purple-500/20" />
        <rect x="92" y="12" width="16" height="8" rx="2" className="fill-blue-500/20" />
        <rect x="162" y="12" width="16" height="8" rx="2" className="fill-emerald-500/20" />
        <text x="30" y="18" className="fill-purple-400 text-[5px]" textAnchor="middle">
          U
        </text>
        <text x="100" y="18" className="fill-blue-400 text-[5px]" textAnchor="middle">
          S
        </text>
        <text x="170" y="18" className="fill-emerald-400 text-[5px]" textAnchor="middle">
          D
        </text>
      </svg>
    ),
  },
  {
    title: 'Data Flow Diagram',
    desc: 'Inputs, processes, outputs, and data storage paths',
    nodes: 11,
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
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    preview: (
      <svg viewBox="0 0 200 120" className="h-24 w-full" fill="none">
        <ellipse
          cx="30"
          cy="30"
          rx="20"
          ry="12"
          className="fill-purple-500/20 stroke-purple-500/30"
          strokeWidth="1"
        />
        <rect
          x="65"
          y="18"
          width="55"
          height="25"
          rx="4"
          className="fill-blue-500/20 stroke-blue-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="170"
          cy="30"
          rx="18"
          ry="12"
          className="fill-emerald-500/20 stroke-emerald-500/30"
          strokeWidth="1"
        />
        <ellipse
          cx="170"
          cy="90"
          rx="18"
          ry="12"
          className="fill-amber-500/20 stroke-amber-500/30"
          strokeWidth="1"
        />
        <rect
          x="65"
          y="78"
          width="40"
          height="25"
          rx="4"
          className="fill-pink-500/20 stroke-pink-500/30"
          strokeWidth="1"
        />
        <line x1="50" y1="30" x2="65" y2="30" className="stroke-purple-500/30" strokeWidth="1" />
        <line x1="120" y1="30" x2="152" y2="30" className="stroke-blue-500/30" strokeWidth="1" />
        <line
          x1="100"
          y1="43"
          x2="100"
          y2="78"
          className="stroke-blue-500/20"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <line x1="105" y1="90" x2="152" y2="90" className="stroke-pink-500/30" strokeWidth="1" />
        <circle cx="65" cy="30" r="2" className="fill-purple-400" />
        <circle cx="120" cy="30" r="2" className="fill-blue-400" />
        <circle cx="152" cy="30" r="2" className="fill-emerald-400" />
        <circle cx="100" cy="43" r="2" className="fill-blue-400" />
        <circle cx="105" cy="90" r="2" className="fill-pink-400" />
        <circle cx="152" cy="90" r="2" className="fill-amber-400" />
      </svg>
    ),
  },
]

export function GeneratedDiagrams() {
  return (
    <section id="diagrams" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Visualize with{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              intelligent diagrams
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Automatically generate architecture diagrams, flowcharts, and data models from your
            requirements.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {diagrams.map((diagram, i) => {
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
                key={diagram.title}
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                style={{ rotateX: tiltX, rotateY: tiltY, perspective: 800 }}
                className="group border-border/40 bg-card/40 hover:bg-card/60 relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/5 sm:p-6"
              >
                <motion.div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(168,85,247,0.06), transparent 40%)`,
                  }}
                />
                <div className="relative z-10 mb-4 flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/10 bg-gradient-to-br from-purple-500/10 to-blue-500/10 text-purple-400 transition-transform duration-300 group-hover:scale-110">
                    {diagram.icon}
                  </div>
                  <span className="text-muted-foreground/30 border-border/20 rounded border px-2 py-0.5 font-mono text-[10px]">
                    {diagram.nodes} nodes
                  </span>
                </div>

                <div className="border-border/20 relative z-10 mb-4 rounded-xl border bg-black/30 p-3 dark:bg-white/[0.02]">
                  {diagram.preview}
                </div>

                <h3 className="relative z-10 mb-1 text-sm font-semibold tracking-tight sm:text-base">
                  {diagram.title}
                </h3>
                <p className="text-muted-foreground/60 relative z-10 text-xs">{diagram.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
