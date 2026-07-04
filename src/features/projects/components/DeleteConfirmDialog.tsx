'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Loader2, AlertTriangle } from 'lucide-react'

interface DeleteConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => Promise<{ error?: string }>
  projectName: string
}

export function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
  projectName,
}: DeleteConfirmDialogProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async () => {
    setDeleting(true)
    setError('')
    const result = await onConfirm()
    setDeleting(false)
    if (result?.error) {
      setError(result.error)
    } else {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="border-border/50 bg-card w-full max-w-sm overflow-hidden rounded-2xl border shadow-2xl shadow-black/10">
              <div className="border-border/50 flex items-center justify-between border-b px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="bg-destructive/10 border-destructive/20 flex h-8 w-8 items-center justify-center rounded-lg border">
                    <AlertTriangle className="text-destructive h-4 w-4" />
                  </div>
                  <h2 className="text-lg font-semibold">Delete Project</h2>
                </div>
                <button
                  onClick={onClose}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-6">
                <p className="text-muted-foreground text-sm">
                  Are you sure you want to delete{' '}
                  <span className="text-foreground font-semibold">{projectName}</span>? This action
                  cannot be undone. All associated requirements and data will be permanently
                  removed.
                </p>

                {error && (
                  <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-lg border px-4 py-3 text-sm">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={deleting}
                    className="border-input bg-background hover:bg-accent h-11 rounded-lg border px-5 text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="bg-destructive hover:bg-destructive/90 flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition-colors disabled:opacity-50"
                  >
                    {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
