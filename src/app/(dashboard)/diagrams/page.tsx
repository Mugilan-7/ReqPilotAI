'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import * as Tabs from '@radix-ui/react-tabs'
import Link from 'next/link'
import { DiagramViewer } from '@/features/diagrams/components/DiagramViewer'
import { cn } from '@/lib/utils'
import {
  Database,
  Boxes,
  Users,
  Workflow,
  Waypoints,
  GitBranch,
  ChevronRight,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react'

const DIAGRAM_TYPES = [
  {
    type: 'er-diagram',
    label: 'ER Diagram',
    description: 'Entity-relationship diagram of the database schema',
    icon: Database,
    color: 'from-sky-500 to-blue-500',
  },
  {
    type: 'class-diagram',
    label: 'Class Diagram',
    description: 'UML class diagram of the system architecture',
    icon: Boxes,
    color: 'from-violet-500 to-purple-500',
  },
  {
    type: 'use-case-diagram',
    label: 'Use Case Diagram',
    description: 'Actors and their interactions with the system',
    icon: Users,
    color: 'from-emerald-500 to-teal-500',
  },
  {
    type: 'activity-diagram',
    label: 'Activity Diagram',
    description: 'End-to-end workflow of key processes',
    icon: Workflow,
    color: 'from-orange-500 to-red-500',
  },
  {
    type: 'sequence-diagram',
    label: 'Sequence Diagram',
    description: 'Interaction flow between system components',
    icon: Waypoints,
    color: 'from-fuchsia-500 to-pink-500',
  },
  {
    type: 'flowchart',
    label: 'Flowchart',
    description: 'Process flowchart for core workflows',
    icon: GitBranch,
    color: 'from-cyan-500 to-teal-500',
  },
]

interface DiagramRecord {
  id: string
  type: string
  title: string
  description?: string | null
  definition: string
  status: string
  source?: string | null
  generatedAt?: string | null
}

interface DiagramListData {
  diagrams: DiagramRecord[]
  counts: { total: number; stored: number; aiGenerated: number; failed: number }
}

interface ProjectInfo {
  id: string
  name: string
}

export default function DiagramsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const projectId = searchParams.get('projectId')

  const [activeTab, setActiveTab] = useState(DIAGRAM_TYPES[0].type)
  const [diagrams, setDiagrams] = useState<DiagramRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generating, setGenerating] = useState<string | null>(null)
  const [generatingAll, setGeneratingAll] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [projects, setProjects] = useState<ProjectInfo[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)

  const fetchDiagrams = useCallback(async () => {
    if (!projectId) return
    try {
      const params = new URLSearchParams()
      if (projectId) params.set('projectId', projectId)
      const res = await fetch(`/api/diagrams?${params}`)
      const data = await res.json()
      if (data.success) {
        const listData: DiagramListData = data.data
        setDiagrams(listData.diagrams)
        setError(null)
      } else {
        setError('Failed to load diagrams')
      }
    } catch {
      setError('Unable to load diagrams')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDiagrams()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchDiagrams])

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

  const diagramMap = new Map(diagrams.map((d) => [d.type, d]))
  const counts = {
    stored: diagrams.length,
    aiGenerated: diagrams.filter((d) => d.source === 'AI' && d.status === 'GENERATED').length,
    total: DIAGRAM_TYPES.length,
  }

  const generateDiagram = async (type: string) => {
    if (!projectId) return
    setGenerating(type)
    try {
      const res = await fetch('/api/diagrams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ diagramType: type, projectId }),
      })
      const data = await res.json()
      if (data.success) {
        await fetchDiagrams()
      } else {
        setError(data.error || 'Failed to generate diagram')
      }
    } catch {
      setError('Failed to generate diagram')
    } finally {
      setGenerating(null)
    }
  }

  const generateAll = async () => {
    if (!projectId) return
    setGeneratingAll(true)
    setProgress({ done: 0, total: DIAGRAM_TYPES.length })

    const poll = setInterval(async () => {
      try {
        const res = await fetch(`/api/diagrams?projectId=${encodeURIComponent(projectId)}`)
        const data = await res.json()
        if (data.success) {
          const listData: DiagramListData = data.data
          setDiagrams(listData.diagrams)
          const done = listData.diagrams.filter(
            (d) => d.status === 'GENERATED' || d.status === 'FAILED',
          ).length
          setProgress({ done, total: DIAGRAM_TYPES.length })
        }
      } catch {
        // ignore transient poll errors
      }
    }, 1500)

    try {
      await fetch('/api/diagrams/generate-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, retryFailed: true }),
      })
    } catch {
      setError('Failed to generate all diagrams')
    } finally {
      clearInterval(poll)
      await fetchDiagrams()
      setProgress(null)
      setGeneratingAll(false)
    }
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
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">System Diagrams</h1>
            <p className="text-muted-foreground/70 mt-1.5 text-sm">
              Select a project to generate UML and architecture diagrams
            </p>
          </div>
        </motion.div>

        <div className="py-24 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10 shadow-sm">
            <Workflow className="h-7 w-7 text-purple-500" />
          </div>
          <h3 className="mb-1.5 text-xl font-semibold tracking-tight">No project selected</h3>
          <p className="text-muted-foreground/70 mx-auto mb-8 max-w-sm text-sm leading-relaxed">
            Create or select a project to generate diagrams from your requirements.
          </p>
          {projectsLoading ? (
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-purple-500" />
          ) : projects.length > 0 ? (
            <div className="mx-auto max-w-md space-y-2">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => router.push(`/diagrams?projectId=${p.id}`)}
                  className="border-border/50 hover:border-border/80 bg-card hover:bg-accent flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition-all"
                >
                  <Workflow className="h-4 w-4 text-purple-500" />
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

  const activeDiagram = DIAGRAM_TYPES.find((d) => d.type === activeTab)
  const activeRecord = activeDiagram ? diagramMap.get(activeDiagram.type) : undefined

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">System Diagrams</h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">
            {counts.stored} stored &bull; {counts.aiGenerated} AI-generated &bull; {counts.total}{' '}
            types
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

      {error && (
        <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : (
        <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <Tabs.List className="bg-muted/50 border-border/50 flex gap-1.5 overflow-x-auto rounded-2xl border p-1.5">
            {DIAGRAM_TYPES.map(({ type, label }) => {
              const rec = diagramMap.get(type)
              const generated = rec?.status === 'GENERATED'
              return (
                <Tabs.Trigger
                  key={type}
                  value={type}
                  className={cn(
                    'relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                    'data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground hover:text-foreground',
                  )}
                >
                  {activeTab === type && (
                    <motion.div
                      layoutId="diagram-tab"
                      className="bg-card border-border/50 absolute inset-0 rounded-xl border shadow-sm"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {label}
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        generated
                          ? 'bg-emerald-500'
                          : rec?.status === 'FAILED'
                            ? 'bg-destructive'
                            : 'bg-muted-foreground/30',
                      )}
                    />
                  </span>
                </Tabs.Trigger>
              )
            })}
          </Tabs.List>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeDiagram && (
                <div className="space-y-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <p className="text-muted-foreground/70 max-w-3xl text-sm leading-relaxed">
                      {activeDiagram.description}
                    </p>
                    <button
                      onClick={() => generateDiagram(activeDiagram.type)}
                      disabled={generating === activeDiagram.type || !!generatingAll}
                      className="border-input bg-background text-muted-foreground hover:text-foreground hover:bg-accent flex h-9 shrink-0 items-center gap-2 rounded-xl border px-4 text-xs font-medium transition-all disabled:opacity-50"
                    >
                      {generating === activeDiagram.type ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {generating === activeDiagram.type ? 'Generating...' : 'AI Generate'}
                    </button>
                  </div>

                  {activeRecord && activeRecord.status === 'GENERATED' ? (
                    <DiagramViewer
                      key={activeRecord.id}
                      code={activeRecord.definition}
                      title={activeRecord.title || activeDiagram.label}
                    />
                  ) : activeRecord?.status === 'FAILED' ? (
                    <div className="bg-card border-border/50 flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border p-8 text-center">
                      <p className="text-destructive text-sm font-medium">Generation failed</p>
                      <p className="text-muted-foreground text-xs">
                        The AI could not produce a valid diagram for this type.
                      </p>
                      <button
                        onClick={() => generateDiagram(activeDiagram.type)}
                        disabled={generating === activeDiagram.type || !!generatingAll}
                        className="flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 text-xs font-medium text-white transition-all hover:from-purple-500 hover:to-blue-500 disabled:opacity-50"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Retry
                      </button>
                    </div>
                  ) : (
                    <div className="bg-card border-border/50 flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border p-8 text-center">
                      <div
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-sm',
                          activeDiagram.color,
                        )}
                      >
                        <activeDiagram.icon className="h-5 w-5 text-white" />
                      </div>
                      <p className="text-sm font-semibold">Not yet generated</p>
                      <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
                        Generate this diagram with AI from the project&apos;s requirements and data.
                      </p>
                      <button
                        onClick={() => generateDiagram(activeDiagram.type)}
                        disabled={generating === activeDiagram.type || !!generatingAll}
                        className="mt-1 flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all hover:from-purple-500 hover:to-blue-500 disabled:opacity-50"
                      >
                        {generating === activeDiagram.type ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                        {generating === activeDiagram.type ? 'Generating...' : 'Generate Diagram'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Tabs.Root>
      )}
    </div>
  )
}
