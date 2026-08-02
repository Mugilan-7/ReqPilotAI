'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  Loader2,
  FileText,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  ListChecks,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface RequirementSummary {
  id: string
  title: string
  status: string
  priority: string
  projectId: string
  projectName: string
  createdAt: string
}

const statusIcon: Record<string, typeof Clock> = {
  DRAFT: AlertCircle,
  REVIEW: Clock,
  APPROVED: CheckCircle2,
  REJECTED: AlertCircle,
  IMPLEMENTED: CheckCircle2,
  VERIFIED: CheckCircle2,
}

const statusColor: Record<string, string> = {
  DRAFT: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  REVIEW: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  APPROVED: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  REJECTED: 'text-red-500 bg-red-500/10 border-red-500/20',
  IMPLEMENTED: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
  VERIFIED: 'text-green-500 bg-green-500/10 border-green-500/20',
}

export default function RequirementsPage() {
  const searchParams = useSearchParams()
  const [requirements, setRequirements] = useState<RequirementSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const projectId = searchParams.get('projectId')
    const url = projectId ? `/api/requirements?projectId=${projectId}` : '/api/requirements'
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setRequirements(data.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [searchParams])

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Requirements</h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">
            View all requirements across your projects
          </p>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : requirements.length === 0 ? (
        <div className="py-24 text-center">
          <div className="bg-muted/50 border-border/50 mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border">
            <FileText className="text-muted-foreground/60 h-7 w-7" />
          </div>
          <h3 className="mb-1.5 text-xl font-semibold tracking-tight">No requirements yet</h3>
          <p className="text-muted-foreground/70 mb-8 text-sm">
            Requirements are created within projects. Go to a project to add requirements.
          </p>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-200 hover:shadow-xl"
          >
            <ArrowRight className="h-4 w-4" />
            View Projects
          </Link>
        </div>
      ) : (
        <div className="border-border/50 bg-card rounded-xl border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-border/50 border-b">
                  <th className="text-muted-foreground px-5 py-3.5 text-left text-xs font-medium tracking-wider uppercase">
                    Title
                  </th>
                  <th className="text-muted-foreground px-5 py-3.5 text-left text-xs font-medium tracking-wider uppercase">
                    Project
                  </th>
                  <th className="text-muted-foreground px-5 py-3.5 text-left text-xs font-medium tracking-wider uppercase">
                    Status
                  </th>
                  <th className="text-muted-foreground px-5 py-3.5 text-left text-xs font-medium tracking-wider uppercase">
                    Priority
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border/50 divide-y">
                {requirements.map((req) => {
                  const StatusIcon = statusIcon[req.status] || ListChecks
                  return (
                    <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-4">
                        <Link
                          href={`/projects/${req.projectId}`}
                          className="font-medium transition-colors hover:text-purple-400"
                        >
                          {req.title}
                        </Link>
                      </td>
                      <td className="text-muted-foreground px-5 py-4">
                        <Link
                          href={`/projects/${req.projectId}`}
                          className="hover:text-foreground transition-colors"
                        >
                          {req.projectName}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                            statusColor[req.status] || 'text-muted-foreground bg-muted/50',
                          )}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {req.status.charAt(0) + req.status.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                            req.priority === 'HIGH'
                              ? 'border-red-500/20 bg-red-500/10 text-red-500'
                              : req.priority === 'MEDIUM'
                                ? 'border-amber-500/20 bg-amber-500/10 text-amber-500'
                                : 'border-green-500/20 bg-green-500/10 text-green-500',
                          )}
                        >
                          {req.priority || 'MEDIUM'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
