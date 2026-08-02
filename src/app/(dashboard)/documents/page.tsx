'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  FileText,
  BookOpen,
  Target,
  Eye,
  ListChecks,
  FileCheck,
  Database,
  Terminal,
  Route,
  FolderTree,
  Calendar,
  DollarSign,
  ShieldAlert,
  Bug,
  Rocket,
  Sparkles,
  Loader2,
  Archive,
  ChevronRight,
  Download,
  Wand2,
} from 'lucide-react'

const DOCUMENT_TYPES = [
  {
    type: 'executive-summary',
    label: 'Executive Summary',
    icon: Rocket,
    color: 'from-purple-500 to-pink-500',
  },
  {
    type: 'project-scope',
    label: 'Project Scope',
    icon: Target,
    color: 'from-blue-500 to-cyan-500',
  },
  { type: 'vision', label: 'Vision', icon: Eye, color: 'from-emerald-500 to-teal-500' },
  { type: 'srs', label: 'SRS', icon: BookOpen, color: 'from-orange-500 to-red-500' },
  {
    type: 'functional-requirements',
    label: 'Functional Requirements',
    icon: ListChecks,
    color: 'from-violet-500 to-purple-500',
  },
  {
    type: 'non-functional-requirements',
    label: 'Non-Functional Requirements',
    icon: ShieldAlert,
    color: 'from-indigo-500 to-blue-500',
  },
  {
    type: 'user-stories',
    label: 'User Stories',
    icon: FileText,
    color: 'from-pink-500 to-rose-500',
  },
  {
    type: 'acceptance-criteria',
    label: 'Acceptance Criteria',
    icon: FileCheck,
    color: 'from-green-500 to-emerald-500',
  },
  { type: 'use-cases', label: 'Use Cases', icon: Route, color: 'from-amber-500 to-yellow-500' },
  {
    type: 'database-schema',
    label: 'Database Schema',
    icon: Database,
    color: 'from-sky-500 to-blue-500',
  },
  { type: 'sql', label: 'SQL Schema', icon: Terminal, color: 'from-cyan-500 to-teal-500' },
  { type: 'rest-api', label: 'REST API', icon: Route, color: 'from-fuchsia-500 to-purple-500' },
  {
    type: 'folder-structure',
    label: 'Folder Structure',
    icon: FolderTree,
    color: 'from-gray-500 to-slate-500',
  },
  {
    type: 'sprint-planning',
    label: 'Sprint Planning',
    icon: Calendar,
    color: 'from-red-500 to-orange-500',
  },
  {
    type: 'risk-analysis',
    label: 'Risk Analysis',
    icon: ShieldAlert,
    color: 'from-yellow-500 to-amber-500',
  },
  {
    type: 'cost-estimation',
    label: 'Cost Estimation',
    icon: DollarSign,
    color: 'from-green-500 to-lime-500',
  },
  { type: 'test-cases', label: 'Test Cases', icon: Bug, color: 'from-rose-500 to-red-500' },
  {
    type: 'deployment-checklist',
    label: 'Deployment Checklist',
    icon: Rocket,
    color: 'from-teal-500 to-cyan-500',
  },
]

interface SpecDocument {
  id: string
  title: string
  type: string
  content: string
  status: string
  source: string
  generatedAt: string | null
  projectId: string | null
  createdAt: string
  updatedAt: string
}

interface ProjectInfo {
  id: string
  name: string
}

interface ApiResponse {
  success: boolean
  data: {
    documents: SpecDocument[]
    counts: {
      total: number
      stored: number
      aiGenerated: number
      generating: number
      failed: number
    }
  }
}

export default function DocumentsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const projectId = searchParams.get('projectId')

  const [documents, setDocuments] = useState<SpecDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generating, setGenerating] = useState<string | null>(null)
  const [generatingAll, setGeneratingAll] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [genError, setGenError] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ id: string; label: string; content: string } | null>(
    null,
  )
  const [projects, setProjects] = useState<ProjectInfo[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)

  const fetchDocuments = useCallback(async () => {
    if (!projectId) return
    try {
      const params = new URLSearchParams()
      if (projectId) params.set('projectId', projectId)
      const res = await fetch(`/api/specifications?${params}`)
      const data: ApiResponse = await res.json()
      if (data.success) {
        setDocuments(data.data.documents)
        setError(null)
      } else {
        setError('Failed to load specifications')
      }
    } catch {
      setError('Unable to load specifications')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchDocuments])

  useEffect(() => {
    if (!projectId) {
      fetch('/api/projects?limit=100')
        .then((r) => r.json())
        .then((data) => {
          if (data.success) setProjects(data.data)
        })
        .catch(() => {})
        .finally(() => setProjectsLoading(false))
    }
  }, [projectId])

  const docMap = new Map(documents.map((d) => [d.type, d]))

  const stored = documents.length
  const aiGenerated = documents.filter((d) => d.source === 'AI' && d.status === 'GENERATED').length

  const generateDocument = async (type: string, label: string) => {
    if (!projectId) return
    setGenerating(type)
    try {
      const res = await fetch('/api/specifications/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ specificationType: type, projectId }),
      })
      const data = await res.json()
      if (data.success) {
        await fetchDocuments()
        setPreview({ id: data.data.id, label, content: data.data.content })
      } else {
        setGenError(data.error || 'Failed to generate specification')
      }
    } catch {
      setGenError('Failed to generate specification')
    } finally {
      setGenerating(null)
    }
  }

  const generateAll = async () => {
    if (!projectId) return
    setGeneratingAll(true)
    setProgress({ done: 0, total: DOCUMENT_TYPES.length })

    const poll = setInterval(async () => {
      try {
        const res = await fetch(`/api/specifications?projectId=${encodeURIComponent(projectId)}`)
        const data: ApiResponse = await res.json()
        if (data.success) {
          setDocuments(data.data.documents)
          const done = data.data.documents.filter(
            (d) => d.status === 'GENERATED' || d.status === 'FAILED',
          ).length
          setProgress({ done, total: DOCUMENT_TYPES.length })
        }
      } catch {
        // ignore transient poll errors
      }
    }, 1500)

    try {
      await fetch('/api/specifications/generate-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, retryFailed: true }),
      })
    } catch {
      setGenError('Failed to generate all specifications')
    } finally {
      clearInterval(poll)
      await fetchDocuments()
      setProgress(null)
      setGeneratingAll(false)
    }
  }

  const downloadMarkdown = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!projectId) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Specifications</h1>
            <p className="text-muted-foreground/70 mt-1.5 text-sm">
              Select a project to generate and manage specifications
            </p>
          </div>
        </motion.div>

        <div className="py-24 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10 shadow-sm">
            <FileText className="h-7 w-7 text-purple-500" />
          </div>
          <h3 className="mb-1.5 text-xl font-semibold tracking-tight">No project selected</h3>
          <p className="text-muted-foreground/70 mx-auto mb-8 max-w-sm text-sm leading-relaxed">
            Create or select a project to generate specifications from your requirements.
          </p>
          {projectsLoading ? (
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-purple-500" />
          ) : projects.length > 0 ? (
            <div className="mx-auto max-w-md space-y-2">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => router.push(`/documents?projectId=${p.id}`)}
                  className="border-border/50 hover:border-border/80 bg-card hover:bg-accent flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition-all"
                >
                  <FileText className="h-4 w-4 text-purple-500" />
                  {p.name}
                  <ChevronRight className="text-muted-foreground/30 ml-auto h-4 w-4" />
                </button>
              ))}
            </div>
          ) : (
            <Link
              href="/projects"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-7 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all hover:from-purple-500 hover:to-blue-500"
            >
              Create a Project
            </Link>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Specifications</h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">
            {stored} stored &bull; {aiGenerated} AI-generated &bull; {DOCUMENT_TYPES.length} types
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={generateAll}
            disabled={generatingAll}
            className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all duration-200 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50"
          >
            {generatingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            {generatingAll ? 'Generating...' : 'Generate All with AI'}
          </button>
          {documents.length > 0 && (
            <button
              onClick={() => {
                const zip = () =>
                  import('jszip').then(({ default: JSZip }) => {
                    const jszip = new JSZip()
                    for (const doc of documents) {
                      jszip.file(`${doc.type}.md`, doc.content || '')
                    }
                    jszip.file(
                      'README.md',
                      `# ReqPilot AI — Specifications\n\nGenerated on ${new Date().toISOString().split('T')[0]}\n\nContains specification documents.`,
                    )
                    jszip.generateAsync({ type: 'blob' }).then((blob) => {
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = 'reqpilot-ai-specs.zip'
                      a.click()
                      URL.revokeObjectURL(url)
                    })
                  })
                zip()
              }}
              className="border-input bg-background text-muted-foreground hover:text-foreground hover:bg-accent flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-medium transition-all duration-200"
            >
              <Archive className="h-4 w-4" />
              Export ZIP
            </button>
          )}
        </div>
      </motion.div>

      {generatingAll && progress && (
        <div className="bg-card border-border/50 flex items-center gap-3 rounded-xl border px-4 py-3">
          <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">
                Generating {progress.done}/{progress.total}
              </span>
              <span className="text-muted-foreground">
                {Math.round((progress.done / Math.max(progress.total, 1)) * 100)}%
              </span>
            </div>
            <div className="bg-muted mt-2 h-1.5 overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all duration-500"
                style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {genError && (
        <div className="bg-destructive/10 border-destructive/20 text-destructive flex items-center justify-between rounded-xl border px-4 py-3 text-sm">
          <span>{genError}</span>
          <button
            onClick={() => setGenError(null)}
            className="text-destructive/70 hover:text-destructive ml-3 text-xs font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : error ? (
        <div className="py-24 text-center">
          <p className="text-muted-foreground mb-4 text-sm">{error}</p>
          <button
            onClick={fetchDocuments}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all hover:from-purple-500 hover:to-blue-500"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DOCUMENT_TYPES.map(({ type, label, icon: Icon, color }, i) => {
              const doc = docMap.get(type)
              const isGenerating = generating === type
              const statusText = !doc
                ? 'Not yet generated'
                : doc.status === 'GENERATING'
                  ? 'Generating...'
                  : doc.status === 'FAILED'
                    ? 'Generation failed'
                    : 'Generated'
              const isClickable = doc && doc.status === 'GENERATED' && doc.id
              return (
                <div key={type} className="group relative">
                  {isClickable ? (
                    <Link href={`/documents/${doc.id}`}>
                      <CardContent
                        Icon={Icon}
                        color={color}
                        label={label}
                        statusText={statusText}
                        i={i}
                        clickable
                      />
                    </Link>
                  ) : (
                    <CardContent
                      Icon={Icon}
                      color={color}
                      label={label}
                      statusText={statusText}
                      i={i}
                      clickable={false}
                    />
                  )}

                  <div className="mt-1.5 flex gap-1.5 px-1">
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        generateDocument(type, label)
                      }}
                      disabled={isGenerating || !!generatingAll}
                      className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-medium transition-all disabled:opacity-50"
                    >
                      {isGenerating ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      AI Generate
                    </button>
                    {isClickable && (
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          setPreview({ id: doc.id, label, content: doc.content })
                        }}
                        className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-medium transition-all"
                      >
                        <Eye className="h-3 w-3" />
                        Preview
                      </button>
                    )}
                    {isClickable && (
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          downloadMarkdown(doc.content, type)
                        }}
                        className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-medium transition-all"
                      >
                        <Download className="h-3 w-3" />
                        MD
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border-border/50 max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-2xl border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-border/50 flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-bold">{preview.label}</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadMarkdown(preview.content, preview.id)}
                  className="flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 text-xs font-medium text-white transition-all hover:from-purple-500 hover:to-blue-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .md
                </button>
                <button
                  onClick={() => setPreview(null)}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-9 w-9 items-center justify-center rounded-xl transition-all"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none overflow-y-auto p-6">
              <pre className="bg-muted rounded-xl p-4 text-xs leading-relaxed whitespace-pre-wrap">
                {preview.content}
              </pre>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

function CardContent({
  Icon,
  color,
  label,
  statusText,
  i,
  clickable,
}: {
  Icon: React.ComponentType<{ className?: string }>
  color: string
  label: string
  statusText: string
  i: number
  clickable: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.025, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'relative flex items-center gap-4 rounded-2xl border p-5 transition-all duration-300',
        clickable
          ? 'border-border/50 hover:border-primary/30 hover:shadow-primary/5 bg-card cursor-pointer hover:shadow-lg'
          : 'border-border/30 bg-muted/20 cursor-not-allowed opacity-50',
      )}
    >
      <div
        className={cn(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-sm',
          color,
        )}
      >
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold tracking-tight">{label}</p>
        <p className="text-muted-foreground/50 mt-1 text-xs">{statusText}</p>
      </div>
      {clickable && (
        <ChevronRight className="text-muted-foreground/30 group-hover:text-muted-foreground h-4 w-4 shrink-0 transition-colors" />
      )}
    </motion.div>
  )
}
