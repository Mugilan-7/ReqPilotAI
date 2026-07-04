'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { CheckCircle2, FileText, Users, FolderKanban, MessageSquare, Edit3 } from 'lucide-react'

const activities = [
  {
    action: 'Project approved',
    detail: 'SmartSync AI',
    user: 'Alex Morgan',
    time: '2 min ago',
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    action: 'Added requirements',
    detail: '3 new items in DataPipeline v2',
    user: 'Sarah Chen',
    time: '1 hour ago',
    icon: FileText,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    action: 'Team member joined',
    detail: 'DataPipeline v2 project',
    user: 'James Wilson',
    time: '3 hours ago',
    icon: Users,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
  {
    action: 'Updated requirement',
    detail: 'API rate limiting — changed priority to High',
    user: 'Emily Davis',
    time: '5 hours ago',
    icon: Edit3,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
  {
    action: 'Created project',
    detail: 'Mobile API Gateway',
    user: 'Alex Morgan',
    time: '1 day ago',
    icon: FolderKanban,
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
  },
  {
    action: 'Commented on requirement',
    detail: 'User auth flow — "Needs OAuth support"',
    user: 'Sarah Chen',
    time: '1 day ago',
    icon: MessageSquare,
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
  },
]

export function ActivityFeed() {
  return (
    <div className="relative">
      <div className="bg-border/30 absolute top-3 bottom-3 left-[19px] w-px" />
      <div className="space-y-0">
        {activities.map((activity, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            <div
              className={cn(
                'z-10 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl shadow-sm',
                activity.bg,
              )}
            >
              <activity.icon className={cn('h-4 w-4', activity.color)} />
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-foreground text-sm font-semibold">{activity.action}</span>
                <span className="text-muted-foreground/50 text-[10px] font-medium">
                  {activity.time}
                </span>
              </div>
              <p className="text-muted-foreground/70 mt-0.5 text-xs">{activity.detail}</p>
              <p className="text-muted-foreground/50 mt-0.5 text-[10px]">by {activity.user}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
