'use client'

import { useState, useEffect, use, useRef } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ProjectHistoryTimeline } from '@/features/projects/components/ProjectHistoryTimeline'
import { ProjectForm } from '@/features/projects/components/ProjectForm'
import { DeleteConfirmDialog } from '@/features/projects/components/DeleteConfirmDialog'
import { cn } from '@/lib/utils'
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  Archive,
  Calendar,
  FileText,
  Pencil,
  Trash2,
  Loader2,
  FolderKanban,
} from 'lucide-react'

interface ProjectMember {
  id: string
  name: string | null
  email: string
  avatarUrl: string | null
  role: string
}

interface ProjectRequirement {
  id: string
  title: string
  status: string
  priority: string
  type: string
}

interface ProjectDocument {
  id: string
  title: string
  type: string
  createdAt: string
}

interface ProjectMeeting {
  id: string
  title: string
  status: string
  createdAt: string
}

interface ProjectDetail {
  id: string
  name: string
  description: string | null
  status: string
  priority: string
  progress: number
  dueDate: string | null
  createdAt: string
  owner: { id: string; name: string | null; email: string; avatarUrl: string | null } | null
  template: { id: string; name: string; icon: string | null } | null
  members: ProjectMember[]
  requirements: ProjectRequirement[]
  documents: ProjectDocument[]
  meetings: ProjectMeeting[]
  _count: { requirements: number; members: number }
}

interface HistoryItem {
  id: string
  action: string
  entity: string
  metadata: Record<string, unknown> | null
  createdAt: string
  user: { id: string; name: string | null; email: string; avatarUrl: string | null }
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

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const mountedRef = useRef(true)
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetch(`/api/projects/${id}`), fetch(`/api/projects/${id}/history`)])
      .then(([pRes, hRes]) => Promise.all([pRes.json(), hRes.json()]))
      .then(([pData, hData]) => {
        if (cancelled || !mountedRef.current) return
        if (pData.success) setProject(pData.data)
        if (hData.success) setHistory(hData.data)
      })
      .finally(() => {
        if (!cancelled && mountedRef.current) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const loadProjectData = async () => {
    const [pRes, hRes] = await Promise.all([
      fetch(`/api/projects/${id}`),
      fetch(`/api/projects/${id}/history`),
    ])
    const [pData, hData] = await Promise.all([pRes.json(), hRes.json()])
    if (pData.success) setProject(pData.data)
    if (hData.success) setHistory(hData.data)
  }

  const handleEdit = async (form: {
    name: string
    description: string
    status: string
    priority: string
    dueDate: string
    templateId: string
  }) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (data.success) {
      await loadProjectData()
      return {}
    }
    return { error: data.error }
  }

  const handleDelete = async () => {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) {
      router.push('/projects')
      return {}
    }
    return { error: data.error }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-lg font-semibold">Project not found</h2>
        <Link href="/projects" className="text-primary mt-2 inline-block text-sm hover:underline">
          Back to projects
        </Link>
      </div>
    )
  }

  const status = statusConfig[project.status] || statusConfig.DRAFT
  const StatusIcon = status.icon

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <Link
          href="/projects"
          className="text-muted-foreground hover:text-foreground mb-4 inline-flex items-center gap-1.5 text-xs transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to projects
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
              <FolderKanban className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                    status.bg,
                    status.color,
                    status.border,
                  )}
                >
                  <StatusIcon className="h-3 w-3" />
                  {status.label}
                </span>
              </div>
              <p className="text-muted-foreground mt-1.5 max-w-2xl text-sm">
                {project.description || 'No description'}
              </p>
              <div className="text-muted-foreground/60 mt-3 flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </span>
                {project.dueDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Due {new Date(project.dueDate).toLocaleDateString()}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  {project._count.requirements} requirements
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setEditOpen(true)}
              className="border-input bg-background hover:bg-accent inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
            <button
              onClick={() => setDeleteOpen(true)}
              className="border-destructive/20 text-destructive hover:bg-destructive/10 inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35, ease: 'easeOut' }}
          className="space-y-6 xl:col-span-2"
        >
          <div className="border-border/50 bg-card rounded-xl border p-5">
            <h2 className="mb-4 text-sm font-semibold">Progress</h2>
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72">
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="oklch(1 0 0 / 0.08)"
                    strokeWidth="5"
                  />
                  <motion.circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 30}
                    initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 30 * (1 - project.progress / 100) }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={cn(
                      project.progress === 100
                        ? 'text-emerald-500'
                        : project.progress > 50
                          ? 'text-blue-500'
                          : 'text-amber-500',
                    )}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums">
                  {project.progress}%
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-muted-foreground">Completed</span>
                  <span className="ml-auto font-medium">{project.progress}%</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="bg-muted-foreground/30 h-2 w-2 rounded-full" />
                  <span className="text-muted-foreground">Remaining</span>
                  <span className="ml-auto font-medium">{100 - project.progress}%</span>
                </div>
              </div>
            </div>
          </div>

          {project.template && (
            <div className="border-border/50 bg-card rounded-xl border p-5">
              <h2 className="mb-2 text-sm font-semibold">Template</h2>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                  <FolderKanban className="h-4 w-4 text-purple-500" />
                </div>
                <span className="text-sm">{project.template.name}</span>
              </div>
            </div>
          )}

          <div className="border-border/50 bg-card rounded-xl border p-5">
            <h2 className="mb-4 text-sm font-semibold">Team Members</h2>
            {(project.members ?? []).length === 0 ? (
              <p className="text-muted-foreground text-sm">No members yet</p>
            ) : (
              <div className="space-y-3">
                {(project.members ?? []).map((member) => (
                  <div key={member.id} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-xs font-bold text-white">
                      {(member.name || member.email)[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{member.name || 'Unnamed'}</p>
                      <p className="text-muted-foreground text-xs">{member.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35, ease: 'easeOut' }}
        >
          <div className="border-border/50 bg-card rounded-xl border p-5">
            <h2 className="mb-4 text-sm font-semibold">Activity History</h2>
            <ProjectHistoryTimeline activities={history} />
          </div>
        </motion.div>
      </div>

      <ProjectForm
        key={editOpen ? 'edit' : 'closed'}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEdit}
        initialData={{
          name: project.name,
          description: project.description || '',
          status: project.status,
          priority: project.priority,
          dueDate: project.dueDate ? project.dueDate.split('T')[0] : '',
          templateId: project.template?.id || '',
        }}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        projectName={project.name}
      />
    </div>
  )
}
