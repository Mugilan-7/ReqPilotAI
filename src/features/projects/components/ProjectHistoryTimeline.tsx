'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Plus, Pencil, Trash2, CheckCircle2, Archive, RotateCcw, MessageSquare } from 'lucide-react'

interface HistoryItem {
  id: string
  action: string
  entity: string
  metadata: Record<string, unknown> | null
  createdAt: string
  user: { id: string; name: string | null; email: string; avatarUrl: string | null }
}

interface ProjectHistoryTimelineProps {
  activities: HistoryItem[]
}

const actionConfig: Record<
  string,
  { icon: typeof Plus; color: string; bg: string; label: string }
> = {
  CREATED: { icon: Plus, color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Created' },
  UPDATED: { icon: Pencil, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Updated' },
  DELETED: { icon: Trash2, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Deleted' },
  COMPLETED: {
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    label: 'Completed',
  },
  ARCHIVED: { icon: Archive, color: 'text-slate-500', bg: 'bg-slate-500/10', label: 'Archived' },
  RESTORED: { icon: RotateCcw, color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Restored' },
  COMMENTED: {
    icon: MessageSquare,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    label: 'Commented',
  },
}

function getActionConfig(action: string) {
  return (
    actionConfig[action] || {
      icon: Pencil,
      color: 'text-muted-foreground',
      bg: 'bg-muted/50',
      label: action,
    }
  )
}

export function ProjectHistoryTimeline({ activities }: ProjectHistoryTimelineProps) {
  if (activities.length === 0) {
    return (
      <div className="text-muted-foreground py-12 text-center text-sm">
        No activity recorded yet.
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="bg-border/50 absolute top-3 bottom-3 left-[19px] w-px" />
      {activities.map((item, i) => {
        const config = getActionConfig(item.action)
        const Icon = config.icon

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03, duration: 0.25, ease: 'easeOut' }}
            className="relative flex gap-4 pb-5 last:pb-0"
          >
            <div
              className={cn(
                'z-10 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full',
                config.bg,
              )}
            >
              <Icon className={cn('h-4 w-4', config.color)} />
            </div>
            <div className="min-w-0 flex-1 pt-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-foreground text-sm font-medium">{config.label}</span>
                <span className="text-muted-foreground/60 text-[10px]">
                  {formatTime(item.createdAt)}
                </span>
              </div>
              {(() => {
                const meta = item.metadata as Record<string, unknown> | null
                if (meta?.changes && Array.isArray(meta.changes)) {
                  return (
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      Changed: {(meta.changes as string[]).join(', ')}
                    </p>
                  )
                }
                if (meta?.name) {
                  return <p className="text-muted-foreground mt-0.5 text-xs">{String(meta.name)}</p>
                }
                return null
              })()}
              <p className="text-muted-foreground/60 mt-0.5 text-[10px]">
                by {item.user.name || item.user.email}
              </p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function formatTime(dateStr: string) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hrs = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hrs < 24) return `${hrs}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}
