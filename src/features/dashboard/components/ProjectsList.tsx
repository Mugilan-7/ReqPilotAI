'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
  FolderKanban,
  MoreHorizontal,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

const projects = [
  {
    name: 'SmartSync AI',
    description: 'AI-powered data synchronization platform',
    status: 'active' as const,
    progress: 75,
    members: 4,
    due: 'Dec 15, 2026',
  },
  {
    name: 'DataPipeline v2',
    description: 'Real-time data processing pipeline',
    status: 'active' as const,
    progress: 45,
    members: 3,
    due: 'Jan 20, 2027',
  },
  {
    name: 'WebApp Redesign',
    description: 'Complete UI/UX redesign of main dashboard',
    status: 'completed' as const,
    progress: 100,
    members: 2,
    due: 'Nov 30, 2026',
  },
  {
    name: 'Mobile API Gateway',
    description: 'RESTful API gateway for mobile clients',
    status: 'draft' as const,
    progress: 15,
    members: 5,
    due: 'Feb 10, 2027',
  },
]

const statusConfig = {
  active: {
    label: 'Active',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    icon: CheckCircle2,
  },
  draft: {
    label: 'Draft',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    icon: AlertCircle,
  },
}

export function ProjectsList() {
  return (
    <div className="space-y-3">
      {projects.map((project, i) => {
        const status = statusConfig[project.status]
        const StatusIcon = status.icon
        return (
          <motion.div
            key={project.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="group border-border/50 bg-card hover:border-border/80 cursor-pointer rounded-2xl border p-5 transition-all duration-300 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10 shadow-sm">
                  <FolderKanban className="h-5 w-5 text-purple-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-foreground text-sm font-semibold tracking-tight">
                      {project.name}
                    </h3>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                        status.bg,
                        status.color,
                        status.border,
                      )}
                    >
                      <StatusIcon className="h-2.5 w-2.5" />
                      {status.label}
                    </span>
                  </div>
                  <p className="text-muted-foreground/70 mt-1 text-xs">{project.description}</p>
                  <div className="mt-2.5 flex items-center gap-4">
                    <span className="text-muted-foreground/50 text-[10px]">
                      {project.members} members
                    </span>
                    <span className="text-muted-foreground/50 text-[10px]">Due {project.due}</span>
                  </div>
                </div>
              </div>
              <div className="ml-3 flex shrink-0 items-center gap-1">
                <button className="text-muted-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-xl opacity-0 transition-all duration-200 group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button className="text-muted-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-xl opacity-0 transition-all duration-200 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-muted-foreground/50 text-[10px]">Progress</span>
                <span className="text-muted-foreground/70 text-[10px] font-medium tabular-nums">
                  {project.progress}%
                </span>
              </div>
              <div className="bg-muted/50 h-1.5 overflow-hidden rounded-full">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ delay: i * 0.06 + 0.3, duration: 1, ease: 'easeOut' }}
                  className={cn(
                    'h-full rounded-full transition-colors',
                    project.progress === 100
                      ? 'bg-emerald-500'
                      : project.progress > 50
                        ? 'bg-blue-500'
                        : 'bg-amber-500',
                  )}
                />
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
