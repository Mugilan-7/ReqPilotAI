'use client'

import { motion, useInView, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, FolderKanban, FileText, Users, CheckCircle2 } from 'lucide-react'

const cards = [
  {
    label: 'Active Projects',
    value: 12,
    change: '+2',
    trend: 'up',
    subtitle: 'this week',
    icon: FolderKanban,
    gradient: 'from-purple-500/20 to-blue-500/10',
    border: 'border-purple-500/20',
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-500/10',
  },
  {
    label: 'Total Requirements',
    value: 48,
    change: '+8',
    trend: 'up',
    subtitle: 'this week',
    icon: FileText,
    gradient: 'from-blue-500/20 to-cyan-500/10',
    border: 'border-blue-500/20',
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
  },
  {
    label: 'Team Members',
    value: 8,
    change: '+1',
    trend: 'up',
    subtitle: 'joining soon',
    icon: Users,
    gradient: 'from-amber-500/20 to-orange-500/10',
    border: 'border-amber-500/20',
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-500/10',
  },
  {
    label: 'Completed',
    value: 24,
    change: '-3',
    trend: 'down',
    subtitle: 'vs last week',
    icon: CheckCircle2,
    gradient: 'from-emerald-500/20 to-green-500/10',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-500/10',
  },
]

function AnimatedValue({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [displayed, setDisplayed] = useState(0)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  useEffect(() => {
    if (!isInView) return
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.25, 0.4, 0.25, 1],
      onUpdate: (latest) => setDisplayed(Math.round(latest)),
    })
    return () => controls.stop()
  }, [isInView, value])

  return (
    <span ref={ref} className="text-3xl font-bold tabular-nums">
      {displayed}
    </span>
  )
}

export function AnalyticsCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
                className={cn('flex h-10 w-10 items-center justify-center rounded-xl', card.iconBg)}
              >
                <card.icon className={cn('h-4.5 w-4.5', card.iconColor)} />
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <AnimatedValue value={card.value} />
                <div className="mt-1.5 flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 text-xs font-medium',
                      card.trend === 'up' ? 'text-emerald-500' : 'text-destructive',
                    )}
                  >
                    {card.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {card.change}
                  </span>
                  <span className="text-muted-foreground/50 text-xs">{card.subtitle}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
