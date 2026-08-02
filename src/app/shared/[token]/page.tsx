'use client'

import { useState, useEffect, use } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react'

export default function SharedDocumentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const [doc, setDoc] = useState<{ title: string; content: string; updatedAt: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetch(`/api/shared/${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return
        if (data.success) setDoc(data.data)
        else setError(data.error || 'Document not found')
      })
      .catch(() => {
        if (active) setError('Failed to load document')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border/50 bg-background/80 sticky top-0 z-10 border-b backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-3 px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-blue-500">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-xs font-semibold">ReqPilot AI — Shared Document</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <AlertTriangle className="text-destructive/60 mb-4 h-10 w-10" />
            <h1 className="mb-2 text-lg font-semibold">Document Unavailable</h1>
            <p className="text-muted-foreground text-sm">{error}</p>
          </div>
        )}

        {doc && (
          <article>
            <div className="mb-8">
              <h1 className="mb-2 text-2xl font-bold">{doc.title}</h1>
              <p className="text-muted-foreground text-xs">
                Last updated{' '}
                {new Date(doc.updatedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div className="prose prose-sm dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-primary prose-code:before:content-none prose-code:after:content-none max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{doc.content}</ReactMarkdown>
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
