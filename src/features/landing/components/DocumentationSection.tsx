'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

const docs = [
  {
    title: 'Getting Started',
    desc: 'Quick start guide to set up your first project and generate requirements in minutes.',
    icon: '01',
    href: '/docs/getting-started',
  },
  {
    title: 'Architecture',
    desc: 'Overview of the ReqPilot AI system architecture, components, and data flow.',
    icon: '02',
    href: '/docs/architecture',
  },
  {
    title: 'API Reference',
    desc: 'Complete API documentation for integrating ReqPilot AI into your workflow.',
    icon: '03',
    href: '/api/auth/me',
  },
  {
    title: 'Folder Structure',
    desc: 'Understanding the generated project structure and how to navigate it.',
    icon: '04',
    href: '/docs/folder-structure',
  },
  {
    title: 'Deployment',
    desc: 'Deploy your generated projects to production with CI/CD pipelines.',
    icon: '05',
    href: '/docs/deployment',
  },
  {
    title: 'Authentication',
    desc: 'Configure authentication, user roles, and permission systems for your projects.',
    icon: '06',
    href: '/docs/auth',
  },
  {
    title: 'AI Features',
    desc: 'Deep dive into AI-powered requirement analysis, generation, and optimization.',
    icon: '07',
    href: '/docs/ai',
  },
  {
    title: 'Voice Meeting',
    desc: 'Use voice AI to capture requirements from team meetings and conversations.',
    icon: '08',
    href: '/docs/voice-meeting',
  },
  {
    title: 'Export & Share',
    desc: 'Export requirements to Jira, Linear, Notion, GitHub, PDF, and Markdown.',
    icon: '09',
    href: '/docs/export',
  },
  {
    title: 'Troubleshooting',
    desc: 'Common issues and solutions for working with ReqPilot AI.',
    icon: '10',
    href: '/docs/troubleshooting',
  },
]

export function DocumentationSection() {
  const router = useRouter()

  return (
    <section id="docs" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Comprehensive{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              documentation
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Everything you need to know about using ReqPilot AI effectively.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {docs.map((doc, i) => (
            <motion.a
              key={doc.title}
              href={doc.href}
              onClick={(e) => {
                e.preventDefault()
                router.push(doc.href)
              }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="group cursor-pointer rounded-2xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.03] to-blue-500/[0.02] p-5 backdrop-blur-xl transition-all duration-300 hover:border-purple-500/30 hover:from-purple-500/[0.06] hover:to-blue-500/[0.04] hover:shadow-lg hover:shadow-purple-500/10"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/10 bg-gradient-to-br from-purple-500/15 to-blue-500/15 font-mono text-xs text-purple-400 transition-transform duration-300 group-hover:scale-110">
                {doc.icon}
              </div>
              <h3 className="text-foreground/90 mb-1.5 text-sm font-bold tracking-tight">
                {doc.title}
              </h3>
              <p className="text-muted-foreground/60 text-xs leading-relaxed">{doc.desc}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
