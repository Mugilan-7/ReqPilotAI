'use client'

import { motion } from 'framer-motion'

const testimonials = [
  {
    quote:
      'ReqPilot AI cut our requirements gathering time by 80%. We went from weekly documentation meetings to shipping features faster than ever.',
    author: 'Sarah Chen',
    role: 'Product Lead',
    company: 'Linear',
  },
  {
    quote:
      "The AI-generated specs are surprisingly accurate. It understands context better than most junior PMs I've worked with.",
    author: 'Marcus Johnson',
    role: 'Engineering Manager',
    company: 'Supabase',
  },
  {
    quote:
      "We use ReqPilot for every sprint. It's become an essential part of our workflow — like having a PM who never sleeps.",
    author: 'Alex Rivera',
    role: 'CTO',
    company: 'Railway',
  },
  {
    quote:
      'The export integrations are seamless. We went from ReqPilot to Linear in one click. The team adoption was instant.',
    author: 'Emily Zhang',
    role: 'Tech Lead',
    company: 'Cal.com',
  },
]

export function Testimonials() {
  return (
    <section className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Loved by{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              product teams
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            See what engineering leaders are saying about ReqPilot AI.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="border-border/40 bg-card/40 hover:bg-card/60 hover:border-border/60 rounded-2xl border p-6 transition-all duration-300 sm:p-8"
            >
              <svg
                className="mb-4 h-6 w-6 text-purple-400/40"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
              <p className="text-muted-foreground/80 mb-6 text-sm leading-relaxed sm:text-base">
                {t.quote}
              </p>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-xs font-bold text-white">
                  {t.author
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <p className="text-sm font-medium">{t.author}</p>
                  <p className="text-muted-foreground/50 text-xs">
                    {t.role} at {t.company}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
