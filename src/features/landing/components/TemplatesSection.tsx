'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

const templates = [
  {
    title: 'Inventory Management',
    desc: 'Complete inventory tracking system with stock levels, reorder points, and supplier management.',
    tags: ['SRS', 'Database', 'API'],
    gradient: 'from-purple-500/20 to-indigo-500/10',
    border: 'border-purple-500/20',
    image: 'I',
  },
  {
    title: 'Hospital Management',
    desc: 'Patient records, appointment scheduling, billing, and staff management system.',
    tags: ['SRS', 'Schema', 'API'],
    gradient: 'from-blue-500/20 to-cyan-500/10',
    border: 'border-blue-500/20',
    image: 'H',
  },
  {
    title: 'CRM Platform',
    desc: 'Customer relationship management with lead tracking, pipeline view, and analytics.',
    tags: ['SRS', 'Diagrams', 'API'],
    gradient: 'from-emerald-500/20 to-teal-500/10',
    border: 'border-emerald-500/20',
    image: 'C',
  },
  {
    title: 'ERP System',
    desc: 'Enterprise resource planning with modules for finance, HR, supply chain, and manufacturing.',
    tags: ['SRS', 'Database', 'Deployment'],
    gradient: 'from-amber-500/20 to-orange-500/10',
    border: 'border-amber-500/20',
    image: 'E',
  },
  {
    title: 'School Management',
    desc: 'Student information system with enrollment, grades, attendance, and parent communication.',
    tags: ['SRS', 'API', 'Schema'],
    gradient: 'from-pink-500/20 to-rose-500/10',
    border: 'border-pink-500/20',
    image: 'S',
  },
  {
    title: 'Library Management',
    desc: 'Catalog management, borrowing system, fine calculation, and member portal.',
    tags: ['Database', 'API', 'Auth'],
    gradient: 'from-indigo-500/20 to-violet-500/10',
    border: 'border-indigo-500/20',
    image: 'L',
  },
  {
    title: 'Task Manager',
    desc: 'Project management tool with kanban boards, sprint planning, and team collaboration.',
    tags: ['SRS', 'Diagrams', 'Deployment'],
    gradient: 'from-cyan-500/20 to-sky-500/10',
    border: 'border-cyan-500/20',
    image: 'T',
  },
  {
    title: 'Learning Management',
    desc: 'Online course platform with video hosting, quizzes, certificates, and student analytics.',
    tags: ['SRS', 'API', 'Schema', 'Auth'],
    gradient: 'from-violet-500/20 to-purple-500/10',
    border: 'border-violet-500/20',
    image: 'L',
  },
]

export function TemplatesSection() {
  const router = useRouter()

  return (
    <section id="templates" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 text-center sm:mb-20"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Jumpstart with{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              project templates
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Pre-built requirement templates for common project types. Get started in seconds.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {templates.map((template, i) => (
            <motion.div
              key={template.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`group rounded-3xl border-2 ${template.border} bg-gradient-to-br ${template.gradient} cursor-default p-5 backdrop-blur-2xl transition-all duration-400 hover:border-purple-500/40 hover:shadow-2xl hover:shadow-purple-500/10 sm:p-6`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-500/10 bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-lg font-bold text-purple-400 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                {template.image}
              </div>
              <h3 className="text-foreground/90 mb-2 text-sm font-bold tracking-tight sm:text-base">
                {template.title}
              </h3>
              <p className="text-muted-foreground/65 mb-4 text-xs leading-relaxed sm:text-sm">
                {template.desc}
              </p>
              <div className="mb-4 flex flex-wrap gap-1.5">
                {template.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-purple-500/10 bg-purple-500/10 px-2 py-0.5 text-[9px] font-medium text-purple-400/70 sm:text-[10px]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-9 w-full text-xs transition-all duration-300 group-hover:border-purple-500/30 group-hover:bg-purple-500/5"
                onClick={() => router.push('/dashboard/create-project')}
              >
                Generate Project
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
