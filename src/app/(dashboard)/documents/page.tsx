'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import JSZip from 'jszip'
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
  Timer,
  DollarSign,
  ShieldAlert,
  Bug,
  Rocket,
  Sparkles,
  Loader2,
  Archive,
  ChevronRight,
} from 'lucide-react'

const DOCUMENT_TYPES = [
  {
    type: 'executive-summary',
    label: 'Executive Summary',
    icon: Rocket,
    color: 'from-purple-500 to-pink-500',
  },
  { type: 'scope', label: 'Scope', icon: Target, color: 'from-blue-500 to-cyan-500' },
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
    type: 'database-design',
    label: 'Database Design',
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
  { type: 'timeline', label: 'Timeline', icon: Timer, color: 'from-blue-500 to-indigo-500' },
  {
    type: 'cost-estimation',
    label: 'Cost Estimation',
    icon: DollarSign,
    color: 'from-green-500 to-lime-500',
  },
  {
    type: 'risk-analysis',
    label: 'Risk Analysis',
    icon: ShieldAlert,
    color: 'from-yellow-500 to-amber-500',
  },
  { type: 'test-cases', label: 'Test Cases', icon: Bug, color: 'from-rose-500 to-red-500' },
  {
    type: 'deployment-checklist',
    label: 'Deployment Checklist',
    icon: Rocket,
    color: 'from-teal-500 to-cyan-500',
  },
  {
    type: 'deployment-guide',
    label: 'Deployment Guide',
    icon: BookOpen,
    color: 'from-slate-500 to-gray-500',
  },
]

interface DocumentInfo {
  id: string
  title: string
  type: string
  content?: string
  createdAt: string
  updatedAt: string
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [zipping, setZipping] = useState(false)

  useState(() => {
    fetch('/api/documents')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setDocuments(data.data)
      })
      .finally(() => setLoading(false))
  })

  const handleSeed = async () => {
    setSeeding(true)
    try {
      const res = await fetch('/api/documents/seed', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        const res2 = await fetch('/api/documents')
        const data2 = await res2.json()
        if (data2.success) setDocuments(data2.data)
      }
    } catch {
    } finally {
      setSeeding(false)
    }
  }

  const exportZip = useCallback(async () => {
    setZipping(true)
    try {
      const res = await fetch('/api/documents')
      const data = await res.json()
      if (!data.success) return

      const zip = new JSZip()
      const docs: DocumentInfo[] = data.data

      for (const doc of docs) {
        const fileName = `${doc.type}.md`
        zip.file(fileName, doc.content || '')
      }

      zip.file(
        'README.md',
        `# ReqPilot AI — Specifications\n\nGenerated on ${new Date().toISOString().split('T')[0]}\n\nContains ${docs.length} specification documents.`,
      )

      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'reqpilot-ai-specs.zip'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
    } finally {
      setZipping(false)
    }
  }, [])

  const existingTypes = new Set(documents.map((d) => d.type))
  const hasAllDocs = DOCUMENT_TYPES.every((dt) => existingTypes.has(dt.type))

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
            {documents.length} of {DOCUMENT_TYPES.length} document types available
          </p>
        </div>
        <div className="flex items-center gap-2">
          {documents.length > 0 && (
            <button
              onClick={exportZip}
              disabled={zipping}
              className="border-input bg-background text-muted-foreground hover:text-foreground hover:bg-accent flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-medium transition-all duration-200 disabled:opacity-50"
            >
              {zipping ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
              Export ZIP
            </button>
          )}
          {!hasAllDocs && (
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all duration-200 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Generate All
            </button>
          )}
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOCUMENT_TYPES.map(({ type, label, icon: Icon, color }, i) => {
            const exists = existingTypes.has(type)
            return (
              <Link key={type} href={exists ? `/documents/${type}` : '#'}>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    'group relative flex items-center gap-4 rounded-2xl border p-5 transition-all duration-300',
                    exists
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
                    <p className="text-muted-foreground/50 mt-1 text-xs">
                      {exists ? 'Click to edit' : 'Not yet generated'}
                    </p>
                  </div>
                  {exists && (
                    <ChevronRight className="text-muted-foreground/30 group-hover:text-muted-foreground h-4 w-4 shrink-0 transition-colors" />
                  )}
                </motion.div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
