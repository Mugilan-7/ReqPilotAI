'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { DashboardActivity } from '@/features/dashboard/hooks/useDashboard'
import { CheckCircle2, FolderKanban, Edit3, AlertTriangle, Activity } from 'lucide-react'

interface ActivityFeedProps {
  activities: DashboardActivity[] | null
  loading: boolean
  error: string
}

const actionIcons: Record<string, { icon: typeof Activity; color: string; bg: string }> = {
  CREATED: {
    icon: FolderKanban,
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
  },
  UPDATED: {
    icon: Edit3,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
  DELETED: {
    icon: AlertTriangle,
    color: 'text-destructive',
    bg: 'bg-destructive/10',
  },
  COMPLETED: {
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
}

const entityLabels: Record<string, string> = {
  PROJECT: 'Project',
  REQUIREMENT: 'Requirement',
  DOCUMENT: 'Document',
  MEETING: 'Meeting',
  DIAGRAM: 'Diagram',
}

function formatTime(dateStr: string): string {
  const now = Date.now()
  const date = new Date(dateStr).getTime()
  const diff = now - date
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function getActionText(action: string, entity: string): string {
  const entityLabel = entityLabels[entity] || entity
  const actionLower = action.charAt(0) + action.slice(1).toLowerCase()
  return `${entityLabel} ${actionLower}`
}

function getDetail(activity: DashboardActivity): string {
  const meta = activity.metadata as Record<string, unknown> | null
  if (meta?.name) return String(meta.name)
  if (meta?.title) return String(meta.title)
  if (activity.projectName) return activity.projectName
  return ''
}

function SkeletonItem() {
  return (
    <div className="relative flex gap-4 pb-6 last:pb-0">
      <div className="bg-muted z-10 h-[38px] w-[38px] animate-pulse rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <div className="bg-muted h-4 w-44 animate-pulse rounded" />
        <div className="bg-muted h-3 w-56 animate-pulse rounded" />
        <div className="bg-muted h-3 w-20 animate-pulse rounded" />
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="py-6 text-center">
      <Activity className="text-muted-foreground/30 mx-auto mb-2 h-8 w-8" />
      <p className="text-muted-foreground/60 text-sm">No recent activity</p>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="py-6 text-center">
      <AlertTriangle className="text-destructive/60 mx-auto mb-2 h-5 w-5" />
      <p className="text-destructive/80 text-xs">{message}</p>
    </div>
  )
}

export function ActivityFeed({ activities, loading, error }: ActivityFeedProps) {
  if (error) return <ErrorState message={error} />
  if (loading) {
    return (
      <div className="relative">
        <div className="bg-border/30 absolute top-3 bottom-3 left-[19px] w-px" />
        <div className="space-y-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonItem key={i} />
          ))}
        </div>
      </div>
    )
  }
  if (!activities || activities.length === 0) return <EmptyState />

  return (
    <div className="relative">
      <div className="bg-border/30 absolute top-3 bottom-3 left-[19px] w-px" />
      <div className="space-y-0">
        {activities.map((activity, i) => {
          const actionStyle = actionIcons[activity.action] || {
            icon: Activity,
            color: 'text-muted-foreground',
            bg: 'bg-muted/30',
          }
          const Icon = actionStyle.icon
          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              <div
                className={cn(
                  'z-10 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl shadow-sm',
                  actionStyle.bg,
                )}
              >
                <Icon className={cn('h-4 w-4', actionStyle.color)} />
              </div>
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-foreground text-sm font-semibold">
                    {getActionText(activity.action, activity.entity)}
                  </span>
                  <span className="text-muted-foreground/50 text-[10px] font-medium">
                    {formatTime(activity.createdAt)}
                  </span>
                </div>
                <p className="text-muted-foreground/70 mt-0.5 line-clamp-1 text-xs">
                  {getDetail(activity)}
                </p>
                <p className="text-muted-foreground/50 mt-0.5 text-[10px]">
                  by {activity.user?.name || activity.user?.email || 'Unknown'}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
