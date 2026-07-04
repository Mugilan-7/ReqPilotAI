'use client'

import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { AnalyticsCards } from '@/features/dashboard/components/AnalyticsCards'
import { ProjectsList } from '@/features/dashboard/components/ProjectsList'
import { ActivityFeed } from '@/features/dashboard/components/ActivityFeed'
import { Button } from '@/components/ui/button'
import { Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">
            Here&apos;s what&apos;s happening with your projects today.
          </p>
        </div>
        <Link href="/projects">
          <Button variant="gradient" className="h-11 shrink-0 gap-2 rounded-xl px-6">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </Link>
      </motion.div>

      <AnalyticsCards />

      <div className="grid grid-cols-1 gap-6 lg:gap-8 xl:grid-cols-2">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Recent Projects</h2>
            <Link
              href="/projects"
              className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs font-medium transition-colors"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ProjectsList />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Recent Activity</h2>
          </div>
          <div className="border-border/50 bg-card rounded-2xl border p-5 shadow-sm">
            <ActivityFeed />
          </div>
        </motion.section>
      </div>
    </div>
  )
}
