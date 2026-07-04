'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, RotateCcw, User, Loader2, FileText } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface Version {
  id: string
  version: number
  content: string
  createdAt: string
  createdBy: { name: string | null; email: string }
}

interface VersionHistoryProps {
  documentId: string
  open: boolean
  onClose: () => void
  onRestore: (content: string, version: number) => void
}

export function VersionHistory({ documentId, open, onClose, onRestore }: VersionHistoryProps) {
  const [versions, setVersions] = useState<Version[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedVersion, setSelectedVersion] = useState<Version | null>(null)
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/documents/${documentId}/versions`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.success) setVersions(data.data)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [documentId])

  const saveVersion = async () => {
    try {
      await fetch(`/api/documents/${documentId}/versions`, { method: 'POST' })
      const res = await fetch(`/api/documents/${documentId}/versions`)
      const data = await res.json()
      if (data.success) setVersions(data.data)
    } catch {}
  }

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="border-border/50 bg-card flex max-h-[80vh] w-full max-w-3xl flex-col rounded-2xl border shadow-2xl"
          >
            <div className="border-border/50 flex shrink-0 items-center justify-between border-b px-5 py-4">
              <div className="flex items-center gap-2">
                <Clock className="text-primary h-4 w-4" />
                <h3 className="text-sm font-semibold">Version History</h3>
                <span className="text-muted-foreground ml-2 text-[10px]">
                  {versions.length} versions
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={saveVersion}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent/50 border-border/50 flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[10px] font-medium transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  Snapshot
                </button>
                <button
                  onClick={onClose}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1">
              <div className="border-border/50 w-72 shrink-0 space-y-1 overflow-y-auto border-r p-3">
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
                  </div>
                ) : versions.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-muted-foreground text-xs">No version history yet.</p>
                    <button
                      onClick={saveVersion}
                      className="text-primary mt-2 text-[10px] hover:underline"
                    >
                      Create first snapshot
                    </button>
                  </div>
                ) : (
                  versions.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedVersion(v)
                        setPreview(true)
                      }}
                      className={`w-full rounded-xl p-3 text-left transition-colors ${selectedVersion?.id === v.id ? 'bg-primary/10 border-primary/20 border' : 'hover:bg-accent/50 border border-transparent'}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="bg-muted/50 text-muted-foreground flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[10px] font-bold">
                          v{v.version}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-medium">
                            {formatDate(v.createdAt)}
                          </p>
                          <p className="text-muted-foreground/60 flex items-center gap-1 truncate text-[9px]">
                            <User className="h-2.5 w-2.5" /> {v.createdBy.name || v.createdBy.email}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {preview && selectedVersion ? (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-muted-foreground text-xs font-medium">
                        Preview v{selectedVersion.version}
                      </span>
                      <button
                        onClick={() => {
                          onRestore(selectedVersion.content, selectedVersion.version)
                          onClose()
                        }}
                        className="bg-primary/10 text-primary hover:bg-primary/20 flex h-8 items-center gap-1.5 rounded-lg px-4 text-[10px] font-medium transition-colors"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore this version
                      </button>
                    </div>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {selectedVersion.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <FileText className="text-muted-foreground/20 mb-3 h-10 w-10" />
                    <p className="text-muted-foreground text-xs">Select a version to preview</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
