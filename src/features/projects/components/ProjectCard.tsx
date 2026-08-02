'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  FolderKanban,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  AlertCircle,
  Archive,
} from 'lucide-react'

interface ProjectCardProps {
  project: {
    id: string
    name: string
    description: string | null
    status: string
    priority: string
    progress: number
    dueDate: string | null
    createdAt: string
    owner: { id?: string | null; name: string | null; email: string | null } | null
    template?: { id: string; name: string; icon: string | null } | null
    _count: { requirements: number; members: number }
  }
  onEdit: (project: ProjectCardProps['project']) => void
  onDelete: (project: ProjectCardProps['project']) => void
  index: number
}

const statusConfig = {
  ACTIVE: {
    label: 'Active',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    icon: Clock,
  },
  DRAFT: {
    label: 'Draft',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    icon: AlertCircle,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    icon: CheckCircle2,
  },
  ARCHIVED: {
    label: 'Archived',
    color: 'text-slate-500',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/20',
    icon: Archive,
  },
}

const priorityConfig = {
  CRITICAL: 'border-l-red-500',
  HIGH: 'border-l-amber-500',
  MEDIUM: 'border-l-blue-500',
  LOW: 'border-l-slate-400',
}

export function ProjectCard({ project, onEdit, onDelete, index }: ProjectCardProps) {
  void onDelete
  const status = statusConfig[project.status as keyof typeof statusConfig] || statusConfig.DRAFT
  const StatusIcon = status.icon
  const priorityColor =
    priorityConfig[project.priority as keyof typeof priorityConfig] || priorityConfig.MEDIUM

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35, ease: 'easeOut' }}
      className={cn(
        'group border-border/50 bg-card hover:border-border/80 relative overflow-hidden rounded-xl border transition-all hover:shadow-md',
        'border-l-[3px]',
        priorityColor,
      )}
    >
      <Link href={`/projects/${project.id}`} className="block p-5">
        <div className="flex items-start justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
              <FolderKanban className="h-5 w-5 text-purple-500" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-foreground truncate text-sm font-semibold">{project.name}</h3>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap',
                    status.bg,
                    status.color,
                    status.border,
                  )}
                >
                  <StatusIcon className="h-2.5 w-2.5" />
                  {status.label}
                </span>
              </div>
              <p className="text-muted-foreground mt-1 line-clamp-1 text-xs">
                {project.description || 'No description'}
              </p>
              <div className="text-muted-foreground/60 mt-2 flex items-center gap-4 text-[10px]">
                <span>{project._count?.requirements ?? 0} requirements</span>
                <span>{project._count?.members ?? 0} members</span>
                {project.dueDate && (
                  <span>Due {new Date(project.dueDate).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-muted-foreground/60 text-[10px]">Progress</span>
            <span className="text-muted-foreground text-[10px] font-medium tabular-nums">
              {project.progress}%
            </span>
          </div>
          <div className="bg-muted h-1.5 overflow-hidden rounded-full">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.progress}%` }}
              transition={{ delay: index * 0.04 + 0.2, duration: 0.8, ease: 'easeOut' }}
              className={cn(
                'h-full rounded-full',
                project.progress === 100
                  ? 'bg-emerald-500'
                  : project.progress > 50
                    ? 'bg-blue-500'
                    : 'bg-amber-500',
              )}
            />
          </div>
        </div>
      </Link>

      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={(e) => {
            e.preventDefault()
            onEdit(project)
          }}
          className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-7 w-7 items-center justify-center rounded-md transition-colors"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="absolute right-3 bottom-3 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
        <span className="text-muted-foreground/40 text-[10px]">
          by {project.owner?.name || project.owner?.email || 'Unknown'}
        </span>
      </div>
    </motion.div>
  )
}
