'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { MarkdownEditor } from '@/features/documents/components/MarkdownEditor'
import { ExportBar } from '@/features/documents/components/ExportBar'
import { ShareDialog } from '@/features/documents/components/ShareDialog'
import { VersionHistory } from '@/features/documents/components/versions/VersionHistory'
import { ArrowLeft, Loader2 } from 'lucide-react'

const TYPE_LABELS: Record<string, string> = {
  'executive-summary': 'Executive Summary',
  scope: 'Scope',
  vision: 'Vision',
  srs: 'Software Requirements Specification',
  'functional-requirements': 'Functional Requirements',
  'non-functional-requirements': 'Non-Functional Requirements',
  'user-stories': 'User Stories',
  'acceptance-criteria': 'Acceptance Criteria',
  'use-cases': 'Use Cases',
  'database-design': 'Database Design',
  sql: 'SQL Schema',
  'rest-api': 'REST API Design',
  'folder-structure': 'Folder Structure',
  'sprint-planning': 'Sprint Planning',
  timeline: 'Timeline',
  'cost-estimation': 'Cost Estimation',
  'risk-analysis': 'Risk Analysis',
  'test-cases': 'Test Cases',
  'deployment-checklist': 'Deployment Checklist',
  'deployment-guide': 'Deployment Guide',
}

interface DocumentData {
  id: string
  title: string
  type: string
  content: string
}

function isUUID(str: string) {
  return (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str) ||
    /^[a-z0-9]{20,}$/i.test(str)
  )
}

export default function DocumentEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const [document, setDocument] = useState<DocumentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showShare, setShowShare] = useState(false)
  const [showVersion, setShowVersion] = useState(false)
  const [contentKey, setContentKey] = useState(0)

  useEffect(() => {
    const projectId = searchParams.get('projectId')

    const loadById = isUUID(id)
      ? fetch(`/api/documents/${encodeURIComponent(id)}`).then((r) => r.json())
      : Promise.resolve(null)

    loadById
      .then((data) => {
        if (data && data.success && data.data) {
          setDocument(data.data)
          setLoading(false)
        } else {
          const params = new URLSearchParams({ type: id })
          if (projectId) params.set('projectId', projectId)
          fetch(`/api/documents?${params}`)
            .then((r) => r.json())
            .then((d) => {
              if (d.success && d.data.length > 0) {
                setDocument(d.data[0])
              }
            })
            .finally(() => setLoading(false))
        }
      })
      .catch(() => {
        const params = new URLSearchParams({ type: id })
        if (projectId) params.set('projectId', projectId)
        fetch(`/api/documents?${params}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.success && d.data.length > 0) {
              setDocument(d.data[0])
            }
          })
          .finally(() => setLoading(false))
      })
  }, [id, searchParams])

  const handleSave = async (content: string) => {
    if (document) {
      const res = await fetch(`/api/documents/${document.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
    }
  }

  const handleRestore = (content: string) => {
    if (document) {
      setDocument({ ...document, content })
      setContentKey((prev) => prev + 1)
      handleSave(content)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (!document) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-lg font-semibold">Document not found</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Please generate the documents first from the specifications page.
        </p>
        <Link href="/documents" className="text-primary mt-4 inline-block text-sm hover:underline">
          Back to specifications
        </Link>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-65px)] flex-col">
      <div className="border-border/50 bg-card/50 flex h-12 shrink-0 items-center justify-between border-b px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/documents"
            className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
          <span className="text-muted-foreground text-xs">{TYPE_LABELS[id] || document.title}</span>
        </div>
        <ExportBar
          content={document.content}
          title={document.title}
          onShare={() => setShowShare(true)}
          onVersion={() => setShowVersion(true)}
        />
      </div>

      <div className="min-h-0 flex-1">
        <MarkdownEditor
          key={`${document.id}-${contentKey}`}
          content={document.content}
          title={document.title}
          onSave={handleSave}
        />
      </div>

      {document && (
        <>
          <ShareDialog
            documentId={document.id}
            open={showShare}
            onClose={() => setShowShare(false)}
          />
          <VersionHistory
            documentId={document.id}
            open={showVersion}
            onClose={() => setShowVersion(false)}
            onRestore={handleRestore}
          />
        </>
      )}
    </div>
  )
}
