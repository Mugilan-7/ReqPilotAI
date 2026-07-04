'use client'

import { motion } from 'framer-motion'

const steps = [
  {
    num: '01',
    title: 'Idea',
    desc: 'Share your product vision in plain language. Describe features, problems to solve, and target users — just like talking to a teammate.',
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
        <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    color: 'from-purple-500 to-indigo-500',
    details: ['Natural language descriptions', 'Upload existing docs', 'Import from project tools'],
  },
  {
    num: '02',
    title: 'AI Discussion',
    desc: 'The AI engages in a conversational dialogue, asking clarifying questions to fully understand your requirements and edge cases.',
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
    color: 'from-blue-500 to-cyan-500',
    details: [
      'AI asks clarifying questions',
      'Identifies edge cases',
      'Refines scope & priorities',
    ],
  },
  {
    num: '03',
    title: 'Requirement Analysis',
    desc: 'AI structures your input into comprehensive requirements with user stories, acceptance criteria, and dependency mapping.',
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
    color: 'from-emerald-500 to-teal-500',
    details: ['Structured requirements', 'User stories with AC', 'Dependency graph'],
  },
  {
    num: '04',
    title: 'Document Generation',
    desc: 'Generate polished SRS documents, PRDs, and technical specifications with proper formatting, tables, and version tracking.',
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
    color: 'from-amber-500 to-orange-500',
    details: ['SRS & PRD generation', 'Version history & diffs', 'Export to PDF, MD, JSON'],
  },
  {
    num: '05',
    title: 'Database Design',
    desc: 'AI designs normalized database schemas with tables, relationships, indexes, and constraints based on your requirements.',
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
    color: 'from-pink-500 to-rose-500',
    details: ['Schema generation', 'Relationship mapping', 'Index optimization'],
  },
  {
    num: '06',
    title: 'REST API',
    desc: 'Automatically generate RESTful API specifications with endpoints, request/response schemas, authentication, and error handling.',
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
    color: 'from-indigo-500 to-violet-500',
    details: ['OpenAPI spec generation', 'Endpoint definitions', 'Auth flow design'],
  },
  {
    num: '07',
    title: 'Deployment',
    desc: 'Export everything to your development tools — Jira, Linear, GitHub — and deploy with complete specifications ready for your team.',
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
    color: 'from-purple-500 to-blue-500',
    details: ['Push to Jira / Linear / GitHub', 'Share with team', 'CI/CD ready specs'],
  },
]

function TimelineConnector() {
  return (
    <svg
      className="absolute top-0 left-[23px] h-full w-0.5 overflow-visible sm:left-1/2 sm:-translate-x-px"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="lineGlow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
          {[15, 30, 45, 60, 75, 85].map((pct, i) => (
            <stop key={i} offset={`${pct}%`} stopColor="#a855f7" stopOpacity="0.3" />
          ))}
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.line
        x1="0"
        y1="0"
        x2="0"
        y2="100%"
        stroke="url(#lineGlow)"
        strokeWidth="2"
        strokeDasharray="4 6"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.line
        x1="0"
        y1="0"
        x2="0"
        y2="100%"
        stroke="url(#lineGlow)"
        strokeWidth="6"
        strokeDasharray="4 6"
        opacity="0.3"
        style={{ filter: 'blur(4px)' }}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  )
}

export function InteractiveWorkflow() {
  return (
    <section id="how-it-works" className="relative z-10 overflow-hidden py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            From idea to{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              deployment
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            A seamless AI-powered pipeline that takes your concept to production-ready specs.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          <TimelineConnector />

          <div className="space-y-8 sm:space-y-12">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`relative flex flex-col items-start gap-5 sm:flex-row sm:gap-8 ${
                  i % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'
                }`}
              >
                {/* Node dot */}
                <div className="absolute left-[15px] z-10 sm:left-1/2 sm:-translate-x-1/2">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: 0.2 + i * 0.08,
                      type: 'spring',
                      stiffness: 200,
                    }}
                    className={`h-4 w-4 rounded-full bg-gradient-to-br ${step.color} shadow-lg`}
                    style={{ boxShadow: `0 0 12px rgba(168,85,247,0.3)` }}
                  />
                </div>

                {/* Card */}
                <motion.div
                  whileHover={{ y: -4, scale: 1.01 }}
                  className={`w-full rounded-3xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.04] to-blue-500/[0.02] p-5 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/25 hover:shadow-xl hover:shadow-purple-500/10 sm:w-[calc(50%-28px)] sm:p-6 ${
                    i % 2 === 0 ? 'sm:mr-auto' : 'sm:ml-auto'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${step.color} flex shrink-0 items-center justify-center text-xs font-bold text-white shadow-lg`}
                    >
                      {step.num}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <h3 className="text-foreground/90 text-base font-bold sm:text-lg">
                          {step.title}
                        </h3>
                        <div className={`h-2 w-2 rounded-full bg-gradient-to-br ${step.color}`} />
                      </div>
                      <p className="text-muted-foreground/65 mb-3 text-xs leading-relaxed sm:text-sm">
                        {step.desc}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {step.details.map((d) => (
                          <span
                            key={d}
                            className="rounded-full border border-purple-500/10 bg-purple-500/10 px-2 py-0.5 text-[9px] font-medium text-purple-400/70 sm:text-[10px]"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
