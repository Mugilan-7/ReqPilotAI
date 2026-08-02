'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Loader2, FileText, Save, ArrowLeft, Pencil, Check, X } from 'lucide-react'
import Link from 'next/link'

interface ProjectSummary {
  id: string
  name: string
  description: string
  status: string
  priority: string
  progress: number
  createdAt: string
  updatedAt: string
  owner: { id: string; name: string; email: string }
  summary: string | null
}

interface RequirementItem {
  id: string
  title: string
  description: string
  priority: string
  status: string
  createdAt: string
  updatedAt: string
}

interface UserStoryItem {
  id: string
  title: string
  description: string
  priority: string
  createdAt: string
  updatedAt: string
}

interface AcceptanceCriterionItem {
  id: string
  description: string
  userStoryId: string | null
  createdAt: string
  updatedAt: string
}

interface DatabaseEntityItem {
  id: string
  name: string
  description: string
  fields: string
  createdAt: string
  updatedAt: string
}

interface APIEndpointItem {
  id: string
  method: string
  path: string
  description: string
  requestBody: string
  responseBody: string
  createdAt: string
  updatedAt: string
}

interface RiskItem {
  id: string
  title: string
  description: string
  severity: string
  mitigation: string
  createdAt: string
  updatedAt: string
}

interface FutureEnhancementItem {
  id: string
  title: string
  description: string
  priority: string
  createdAt: string
  updatedAt: string
}

interface DataResponse {
  project: ProjectSummary
  functionalRequirements: RequirementItem[]
  nonFunctionalRequirements: RequirementItem[]
  userStories: UserStoryItem[]
  acceptanceCriteria: AcceptanceCriterionItem[]
  databaseEntities: DatabaseEntityItem[]
  apiEndpoints: APIEndpointItem[]
  risks: RiskItem[]
  futureEnhancements: FutureEnhancementItem[]
}

function InlineEdit({
  value,
  onSave,
  multiline,
}: {
  value: string
  onSave: (val: string) => void
  multiline?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const save = () => {
    onSave(editValue)
    setEditing(false)
  }

  const cancel = () => {
    setEditValue(value)
    setEditing(false)
  }

  if (!editing) {
    return (
      <div className="group relative">
        <div className={multiline ? 'whitespace-pre-wrap' : ''}>
          {value || <span className="text-muted-foreground/40 italic">Click to edit</span>}
        </div>
        <button
          onClick={() => {
            setEditValue(value)
            setEditing(true)
          }}
          className="text-muted-foreground hover:text-foreground absolute top-0 right-0 hidden h-6 w-6 items-center justify-center rounded group-hover:flex"
        >
          <Pencil className="h-3 w-3" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2">
      {multiline ? (
        <textarea
          ref={inputRef as React.Ref<HTMLTextAreaElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          className="border-input bg-background min-h-[60px] w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500/50 focus:outline-none"
        />
      ) : (
        <input
          ref={inputRef as React.Ref<HTMLInputElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          className="border-input bg-background w-full rounded-lg border px-3 py-1.5 text-sm focus:ring-2 focus:ring-purple-500/50 focus:outline-none"
        />
      )}
      <button
        onClick={save}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
      >
        <Check className="h-4 w-4" />
      </button>
      <button
        onClick={cancel}
        className="bg-muted text-muted-foreground hover:text-foreground flex h-8 w-8 items-center justify-center rounded-lg"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export default function RequirementDetailPage() {
  const params = useParams()
  const projectId = params.id as string
  const [data, setData] = useState<DataResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/requirements?projectId=${projectId}`)
      const json = await res.json()
      if (!json.success) {
        setError(json.error || 'Database connection failed')
        return
      }
      setData(json.data)
    } catch {
      setError('Database connection failed')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    const timer = setTimeout(() => void fetchData(), 0)
    return () => clearTimeout(timer)
  }, [fetchData])

  const handleSave = useCallback(
    async (entity: string, id: string, field: string, value: string) => {
      try {
        await fetch('/api/requirements', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entity, id, data: { [field]: value } }),
        })
      } catch {
        // silently fail; the edit is optimistic
      }
    },
    [],
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-24 text-center">
        <div className="bg-destructive/10 border-destructive/20 text-destructive mx-auto mb-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm">
          {error}
        </div>
        <button
          onClick={fetchData}
          className="mx-auto block text-sm text-purple-400 underline underline-offset-2 hover:text-purple-300"
        >
          Try again
        </button>
      </div>
    )
  }

  if (!data) return null

  const sections: { title: string; key: keyof DataResponse; entity: string; icon: string }[] = [
    {
      title: 'Functional Requirements',
      key: 'functionalRequirements',
      entity: 'requirement',
      icon: 'FileText',
    },
    {
      title: 'Non-Functional Requirements',
      key: 'nonFunctionalRequirements',
      entity: 'requirement',
      icon: 'FileText',
    },
    { title: 'User Stories', key: 'userStories', entity: 'userStory', icon: 'FileText' },
    {
      title: 'Acceptance Criteria',
      key: 'acceptanceCriteria',
      entity: 'acceptanceCriteria',
      icon: 'FileText',
    },
    {
      title: 'Database Entities',
      key: 'databaseEntities',
      entity: 'databaseEntity',
      icon: 'FileText',
    },
    { title: 'API Endpoints', key: 'apiEndpoints', entity: 'apiEndpoint', icon: 'FileText' },
    { title: 'Risks', key: 'risks', entity: 'risk', icon: 'FileText' },
    {
      title: 'Future Enhancements',
      key: 'futureEnhancements',
      entity: 'futureEnhancement',
      icon: 'FileText',
    },
  ]

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"
      >
        <div className="flex items-start gap-3">
          <Link
            href="/requirements"
            className="hover:bg-accent text-muted-foreground mt-1 flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{data.project.name}</h1>
            <p className="text-muted-foreground/70 mt-1 text-sm">
              Created {new Date(data.project.createdAt).toLocaleDateString()} &middot; Status:{' '}
              {data.project.status}
            </p>
          </div>
        </div>
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <Save className="h-3.5 w-3.5" />
          Edits save automatically
        </div>
      </motion.div>

      {data.project.summary && (
        <div className="border-border/50 bg-card rounded-xl border p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <FileText className="h-5 w-5 text-purple-400" />
            Executive Summary
          </h2>
          <InlineEdit
            value={data.project.summary}
            onSave={(v) => {
              setData((prev) =>
                prev ? { ...prev, project: { ...prev.project, summary: v } } : prev,
              )
              handleSave('requirement', '', '', v)
            }}
            multiline
          />
        </div>
      )}

      {(sections as { title: string; key: keyof DataResponse; entity: string }[]).map((section) => {
        const rawItems: unknown = data[section.key]
        if (!Array.isArray(rawItems)) return null
        if (rawItems.length === 0) return null
        const castItems = rawItems as {
          id: string
          title?: string
          description?: string
          priority?: string
          severity?: string
          method?: string
          path?: string
          mitigation?: string
          name?: string
          fields?: string
        }[]

        return (
          <div key={section.key} className="border-border/50 bg-card rounded-xl border p-6">
            <h2 className="mb-4 text-lg font-semibold">
              {section.title} ({castItems.length})
            </h2>
            <div className="space-y-4">
              {castItems.map((item) => (
                <div key={item.id} className="border-border/30 bg-muted/30 rounded-lg border p-4">
                  {item.title !== undefined && (
                    <div className="mb-2 font-medium">
                      <InlineEdit
                        value={item.title || ''}
                        onSave={(v) => {
                          handleSave(section.entity, item.id, 'title', v)
                        }}
                      />
                    </div>
                  )}
                  {item.description !== undefined && item.description && (
                    <div className="text-muted-foreground mb-2 text-sm">
                      <InlineEdit
                        value={item.description || ''}
                        onSave={(v) => {
                          handleSave(section.entity, item.id, 'description', v)
                        }}
                        multiline
                      />
                    </div>
                  )}
                  <div className="text-muted-foreground flex flex-wrap gap-2 text-xs">
                    {item.priority !== undefined && item.priority && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          item.priority === 'HIGH'
                            ? 'bg-red-500/10 text-red-400'
                            : item.priority === 'MEDIUM'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-green-500/10 text-green-400'
                        }`}
                      >
                        {item.priority}
                      </span>
                    )}
                    {item.severity !== undefined && item.severity && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          item.severity === 'HIGH'
                            ? 'bg-red-500/10 text-red-400'
                            : item.severity === 'MEDIUM'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-green-500/10 text-green-400'
                        }`}
                      >
                        {item.severity}
                      </span>
                    )}
                    {item.method !== undefined && (
                      <span className="rounded-full bg-blue-500/10 px-2 py-0.5 font-mono font-medium text-blue-400">
                        {item.method.toUpperCase()}
                      </span>
                    )}
                    {item.path !== undefined && item.path && (
                      <span className="text-muted-foreground font-mono">{item.path}</span>
                    )}
                    {item.mitigation !== undefined && item.mitigation && (
                      <span className="text-muted-foreground">Mitigation: {item.mitigation}</span>
                    )}
                    {item.name !== undefined && (
                      <span className="font-medium text-purple-400">{item.name}</span>
                    )}
                  </div>
                  {item.fields !== undefined && item.fields && (
                    <div className="text-muted-foreground mt-2 text-xs">
                      <code className="bg-muted rounded px-1.5 py-0.5">
                        {item.fields.slice(0, 200)}
                        {item.fields.length > 200 ? '...' : ''}
                      </code>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
