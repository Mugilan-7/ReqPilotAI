'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { DashboardProject } from '@/features/dashboard/hooks/useDashboard'
import {
  FolderKanban,
  MoreHorizontal,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FolderOpen,
} from 'lucide-react'
import Link from 'next/link'

interface ProjectsListProps {
  projects: DashboardProject[] | null
  loading: boolean
  error: string
}

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string; border: string; icon: typeof Clock }
> = {
  ACTIVE: {
    label: 'Active',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    icon: Clock,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    icon: CheckCircle2,
  },
  DRAFT: {
    label: 'Draft',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    icon: AlertCircle,
  },
  ARCHIVED: {
    label: 'Archived',
    color: 'text-muted-foreground',
    bg: 'bg-muted/30',
    border: 'border-muted/40',
    icon: FolderKanban,
  },
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function SkeletonRow() {
  return (
    <div className="border-border/50 bg-card rounded-2xl border p-5">
      <div className="flex items-start justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="bg-muted h-10 w-10 animate-pulse rounded-xl" />
          <div className="min-w-0 space-y-2">
            <div className="bg-muted h-4 w-40 animate-pulse rounded" />
            <div className="bg-muted h-3 w-60 animate-pulse rounded" />
            <div className="flex gap-4">
              <div className="bg-muted h-3 w-20 animate-pulse rounded" />
              <div className="bg-muted h-3 w-24 animate-pulse rounded" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <div className="bg-muted h-1.5 w-full animate-pulse rounded-full" />
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="border-border/50 bg-card rounded-2xl border p-8 text-center">
      <FolderOpen className="text-muted-foreground/30 mx-auto mb-3 h-10 w-10" />
      <p className="text-muted-foreground/70 text-sm font-medium">No projects yet</p>
      <p className="text-muted-foreground/50 mt-1 text-xs">
        Create your first project to get started
      </p>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="border-border/50 bg-card rounded-2xl border p-6 text-center">
      <AlertTriangle className="text-destructive/60 mx-auto mb-2 h-6 w-6" />
      <p className="text-destructive text-sm">{message}</p>
    </div>
  )
}

export function ProjectsList({ projects, loading, error }: ProjectsListProps) {
  if (error) return <ErrorState message={error} />
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    )
  }
  if (!projects || projects.length === 0) return <EmptyState />

  return (
    <div className="space-y-3">
      {projects.map((project, i) => {
        const status = statusConfig[project.status] || statusConfig.DRAFT
        const StatusIcon = status.icon
        return (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="group border-border/50 bg-card hover:border-border/80 cursor-pointer rounded-2xl border p-5 transition-all duration-300 hover:shadow-md"
          >
            <Link href={`/projects/${project.id}`}>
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
                    <p className="text-muted-foreground/70 mt-1 line-clamp-1 text-xs">
                      {project.description || 'No description'}
                    </p>
                    <div className="mt-2.5 flex items-center gap-4">
                      <span className="text-muted-foreground/50 text-[10px]">
                        {project.membersCount} members
                      </span>
                      <span className="text-muted-foreground/50 text-[10px]">
                        {project.dueDate ? `Due ${formatDate(project.dueDate)}` : 'No due date'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ml-3 flex shrink-0 items-center gap-1">
                  <div className="text-muted-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-xl opacity-0 transition-all duration-200 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                  <div className="text-muted-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-xl opacity-0 transition-all duration-200 group-hover:opacity-100">
                    <MoreHorizontal className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>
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
