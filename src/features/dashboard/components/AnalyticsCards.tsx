'use client'

import { motion, useInView, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  TrendingUp,
  FolderKanban,
  FileText,
  Users,
  CheckCircle2,
  AlertTriangle,
  Database,
  Globe,
  ShieldAlert,
  Lightbulb,
  BookText,
} from 'lucide-react'

interface AnalyticsCardsProps {
  activeProjects: number
  totalRequirements: number
  totalSpecifications: number
  totalUserStories: number
  totalDatabaseEntities: number
  totalApiEndpoints: number
  totalRisks: number
  totalFutureEnhancements: number
  completedProjects: number
  teamMembers: number
  loading: boolean
  error: string
}

const cardConfigs = [
  {
    label: 'Active Projects',
    key: 'activeProjects' as const,
    icon: FolderKanban,
    gradient: 'from-purple-500/20 to-blue-500/10',
    border: 'border-purple-500/20',
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-500/10',
  },
  {
    label: 'Total Requirements',
    key: 'totalRequirements' as const,
    icon: FileText,
    gradient: 'from-blue-500/20 to-cyan-500/10',
    border: 'border-blue-500/20',
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
  },
  {
    label: 'Specifications',
    key: 'totalSpecifications' as const,
    icon: BookText,
    gradient: 'from-violet-500/20 to-purple-500/10',
    border: 'border-violet-500/20',
    iconColor: 'text-violet-500',
    iconBg: 'bg-violet-500/10',
  },
  {
    label: 'User Stories',
    key: 'totalUserStories' as const,
    icon: Users,
    gradient: 'from-sky-500/20 to-blue-500/10',
    border: 'border-sky-500/20',
    iconColor: 'text-sky-500',
    iconBg: 'bg-sky-500/10',
  },
  {
    label: 'Database Entities',
    key: 'totalDatabaseEntities' as const,
    icon: Database,
    gradient: 'from-emerald-500/20 to-green-500/10',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-500/10',
  },
  {
    label: 'API Endpoints',
    key: 'totalApiEndpoints' as const,
    icon: Globe,
    gradient: 'from-cyan-500/20 to-teal-500/10',
    border: 'border-cyan-500/20',
    iconColor: 'text-cyan-500',
    iconBg: 'bg-cyan-500/10',
  },
  {
    label: 'Risks',
    key: 'totalRisks' as const,
    icon: ShieldAlert,
    gradient: 'from-orange-500/20 to-red-500/10',
    border: 'border-orange-500/20',
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-500/10',
  },
  {
    label: 'Future Enhancements',
    key: 'totalFutureEnhancements' as const,
    icon: Lightbulb,
    gradient: 'from-yellow-500/20 to-amber-500/10',
    border: 'border-yellow-500/20',
    iconColor: 'text-yellow-500',
    iconBg: 'bg-yellow-500/10',
  },
  {
    label: 'Completed',
    key: 'completedProjects' as const,
    icon: CheckCircle2,
    gradient: 'from-emerald-500/20 to-green-500/10',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-500/10',
  },
  {
    label: 'Team Members',
    key: 'teamMembers' as const,
    icon: Users,
    gradient: 'from-amber-500/20 to-orange-500/10',
    border: 'border-amber-500/20',
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-500/10',
  },
]

function AnimatedValue({ value, loading }: { value: number; loading: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [displayed, setDisplayed] = useState(0)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  useEffect(() => {
    if (!isInView || loading) return
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.25, 0.4, 0.25, 1],
      onUpdate: (latest) => setDisplayed(Math.round(latest)),
    })
    return () => controls.stop()
  }, [isInView, value, loading])

  if (loading) {
    return <div className="bg-muted h-9 w-20 animate-pulse rounded-lg" />
  }

  return (
    <span ref={ref} className="text-3xl font-bold tabular-nums">
      {displayed}
    </span>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-card rounded-2xl border p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="bg-muted h-4 w-28 animate-pulse rounded" />
        <div className="bg-muted h-10 w-10 animate-pulse rounded-xl" />
      </div>
      <div className="bg-muted h-9 w-20 animate-pulse rounded-lg" />
      <div className="mt-1.5">
        <div className="bg-muted h-3 w-24 animate-pulse rounded" />
      </div>
    </div>
  )
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="col-span-full">
      <div className="bg-destructive/5 border-destructive/20 text-destructive rounded-2xl border p-6 text-center text-sm">
        <AlertTriangle className="mx-auto mb-2 h-5 w-5" />
        {message}
      </div>
    </div>
  )
}

export function AnalyticsCards({
  activeProjects,
  totalRequirements,
  totalSpecifications,
  totalUserStories,
  totalDatabaseEntities,
  totalApiEndpoints,
  totalRisks,
  totalFutureEnhancements,
  completedProjects,
  teamMembers,
  loading,
  error,
}: AnalyticsCardsProps) {
  if (error) return <ErrorCard message={error} />

  const values = {
    activeProjects,
    totalRequirements,
    totalSpecifications,
    totalUserStories,
    totalDatabaseEntities,
    totalApiEndpoints,
    totalRisks,
    totalFutureEnhancements,
    completedProjects,
    teamMembers,
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-5">
      {loading
        ? Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
        : cardConfigs.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                'bg-card group relative cursor-default overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:shadow-lg',
                card.border,
              )}
            >
              <div
                className={cn(
                  'absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100',
                  `bg-gradient-to-br ${card.gradient}`,
                )}
              />
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-muted-foreground/70 text-sm">{card.label}</span>
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      card.iconBg,
                    )}
                  >
                    <card.icon className={cn('h-4.5 w-4.5', card.iconColor)} />
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <AnimatedValue value={values[card.key]} loading={loading} />
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-500">
                        <TrendingUp className="h-3 w-3" />
                        {values[card.key]}
                      </span>
                      <span className="text-muted-foreground/50 text-xs">total</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
    </div>
  )
}
