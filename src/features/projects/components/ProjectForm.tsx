'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { X, Loader2, FolderKanban } from 'lucide-react'

interface Template {
  id: string
  name: string
  description: string | null
  icon: string | null
  category: string | null
  defaultStatus: string
  defaultPriority: string
  _count: { projects: number }
}

interface ProjectFormData {
  name: string
  description: string
  status: string
  priority: string
  dueDate: string
  templateId: string
}

interface ProjectFormProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: ProjectFormData) => Promise<{ error?: string }>
  initialData?: ProjectFormData | null
  templates?: Template[]
}

const defaultForm: ProjectFormData = {
  name: '',
  description: '',
  status: 'ACTIVE',
  priority: 'MEDIUM',
  dueDate: '',
  templateId: '',
}

const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
]

const priorityOptions = [
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
]

export function ProjectForm({ open, onClose, onSubmit, initialData, templates }: ProjectFormProps) {
  const [form, setForm] = useState<ProjectFormData>(initialData || defaultForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = !!initialData?.name

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Project name is required')
      return
    }
    setSaving(true)
    setError('')
    const result = await onSubmit(form)
    setSaving(false)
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
            <div className="border-border/50 bg-card w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl shadow-black/10">
              <div className="border-border/50 flex items-center justify-between border-b px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                    <FolderKanban className="h-4 w-4 text-purple-500" />
                  </div>
                  <h2 className="text-lg font-semibold">
                    {isEdit ? 'Edit Project' : 'Create Project'}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-6">
                {error && (
                  <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-lg border px-4 py-3 text-sm">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Project name"
                    className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Brief description of the project"
                    rows={3}
                    className="border-input bg-background focus:ring-primary/30 w-full resize-none rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                    >
                      {statusOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Priority</label>
                    <select
                      value={form.priority}
                      onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                    >
                      {priorityOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Due Date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>

                {templates && templates.length > 0 && !isEdit && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Template</label>
                    <select
                      value={form.templateId}
                      onChange={(e) => {
                        const tpl = templates.find((t) => t.id === e.target.value)
                        setForm({
                          ...form,
                          templateId: e.target.value,
                          status: tpl?.defaultStatus || form.status,
                          priority: tpl?.defaultPriority || form.priority,
                        })
                      }}
                      className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                    >
                      <option value="">No template</option>
                      {templates.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="border-input bg-background hover:bg-accent h-11 rounded-lg border px-5 text-sm font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className={cn(
                      'flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition-all',
                      'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50',
                    )}
                  >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isEdit ? 'Save Changes' : saving ? 'Creating Project…' : 'Create Project'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
