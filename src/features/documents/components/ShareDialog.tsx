'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Link2, Copy, CheckCheck, Clock, Trash2, Loader2, ExternalLink } from 'lucide-react'

interface ShareLink {
  id: string
  token: string
  expiresAt: string | null
  createdAt: string
  createdBy: { name: string | null; email: string }
}

interface ShareDialogProps {
  documentId: string
  open: boolean
  onClose: () => void
}

export function ShareDialog({ documentId, open, onClose }: ShareDialogProps) {
  const [links, setLinks] = useState<ShareLink[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [expiresHours, setExpiresHours] = useState(0)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch(`/api/documents/${documentId}/share`)
        const data = await res.json()
        if (!cancelled && data.success) setLinks(data.data)
      } catch {
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [documentId])

  const createLink = async () => {
    setCreating(true)
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expiresInHours: expiresHours > 0 ? expiresHours : undefined }),
      })
      const data = await res.json()
      if (data.success) {
        const res2 = await fetch(`/api/documents/${documentId}/share`)
        const data2 = await res2.json()
        if (data2.success) setLinks(data2.data)
      }
    } catch {
    } finally {
      setCreating(false)
    }
  }

  const revokeLink = async (linkId: string) => {
    try {
      await fetch(`/api/documents/${documentId}/share/${linkId}`, { method: 'DELETE' })
      setLinks((prev) => prev.filter((l) => l.id !== linkId))
    } catch {}
  }

  const copyLink = async (token: string) => {
    const url = `${window.location.origin}/shared/${token}`
    await navigator.clipboard.writeText(url)
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''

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
            className="border-border/50 bg-card w-full max-w-lg rounded-2xl border shadow-2xl"
          >
            <div className="border-border/50 flex items-center justify-between border-b px-5 py-4">
              <div className="flex items-center gap-2">
                <Link2 className="text-primary h-4 w-4" />
                <h3 className="text-sm font-semibold">Share Document</h3>
              </div>
              <button
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <select
                  value={expiresHours}
                  onChange={(e) => setExpiresHours(Number(e.target.value))}
                  className="bg-muted/50 border-border/50 text-muted-foreground focus:border-primary/50 h-10 rounded-xl border px-3 text-xs focus:outline-none"
                >
                  <option value={0}>No expiry</option>
                  <option value={1}>1 hour</option>
                  <option value={24}>24 hours</option>
                  <option value={72}>3 days</option>
                  <option value={168}>7 days</option>
                </select>
                <button
                  onClick={createLink}
                  disabled={creating}
                  className="flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 text-xs font-medium text-white transition-all hover:from-purple-500 hover:to-blue-500 disabled:opacity-50"
                >
                  {creating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" />
                  )}
                  Generate Link
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
                </div>
              ) : links.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-muted-foreground text-xs">
                    No share links yet. Generate one above.
                  </p>
                </div>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {links.map((link) => (
                    <div
                      key={link.id}
                      className="bg-muted/30 border-border/50 flex items-center justify-between rounded-xl border p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <code className="text-muted-foreground truncate font-mono text-[10px]">
                            {baseUrl}/shared/{link.token.slice(0, 12)}...
                          </code>
                          {link.expiresAt && new Date(link.expiresAt) < new Date() ? (
                            <span className="text-destructive bg-destructive/10 rounded px-1.5 py-0.5 text-[9px] font-medium">
                              Expired
                            </span>
                          ) : link.expiresAt ? (
                            <span className="flex items-center gap-1 text-[9px] font-medium text-amber-500">
                              <Clock className="h-2.5 w-2.5" /> Expires {formatDate(link.expiresAt)}
                            </span>
                          ) : (
                            <span className="text-[9px] font-medium text-emerald-500">
                              No expiry
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground/60 mt-0.5 text-[9px]">
                          Created {formatDate(link.createdAt)} by{' '}
                          {link.createdBy.name || link.createdBy.email}
                        </p>
                      </div>
                      <div className="ml-3 flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => copyLink(link.token)}
                          className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                          title="Copy link"
                        >
                          {copied === link.token ? (
                            <CheckCheck className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <a
                          href={`/shared/${link.token}`}
                          target="_blank"
                          className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                          title="Open"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          onClick={() => revokeLink(link.id)}
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                          title="Revoke"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
