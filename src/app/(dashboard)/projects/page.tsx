'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ProjectCard } from '@/features/projects/components/ProjectCard'
import { ProjectForm } from '@/features/projects/components/ProjectForm'
import { ProjectFilters } from '@/features/projects/components/ProjectFilters'
import { TemplateGallery } from '@/features/projects/components/TemplateGallery'
import { Pagination } from '@/features/projects/components/Pagination'
import { DeleteConfirmDialog } from '@/features/projects/components/DeleteConfirmDialog'
import { Button } from '@/components/ui/button'
import { Plus, Loader2, Layers, CheckCircle2, X } from 'lucide-react'

interface Project {
  id: string
  name: string
  description: string | null
  status: string
  priority: string
  progress: number
  dueDate: string | null
  createdAt: string
  owner: { id: string; name: string | null; email: string; avatarUrl: string | null } | null
  template: { id: string; name: string; icon: string | null } | null
  _count: { requirements: number; members: number }
}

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

interface FormData {
  name: string
  description: string
  status: string
  priority: string
  dueDate: string
  templateId: string
}

const defaultFilters = { search: '', status: '', priority: '', sort: 'createdAt', order: 'desc' }

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<{ id?: string; form: FormData } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)
  const [showTemplates, setShowTemplates] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const prevFilters = useRef(filters)
  const fetchId = useRef(0)

  useEffect(() => {
    const id = ++fetchId.current
    const params = new URLSearchParams({ page: String(page), limit: '12', ...filters })
    fetch(`/api/projects?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (id !== fetchId.current) return
        if (data.success) {
          setProjects(data.data)
          setTotal(data.total)
          setTotalPages(data.totalPages)
        }
        setLoading(false)
      })
      .catch(() => {
        if (id === fetchId.current) setLoading(false)
      })
  }, [page, filters])

  const templatesFetched = useRef(false)
  useEffect(() => {
    if (templatesFetched.current) return
    templatesFetched.current = true
    fetch('/api/templates')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setTemplates(data.data)
      })
  }, [])

  useEffect(() => {
    if (
      prevFilters.current.search !== filters.search ||
      prevFilters.current.status !== filters.status ||
      prevFilters.current.priority !== filters.priority
    ) {
      setPage(1)
      prevFilters.current = filters
    }
  }, [filters])

  useEffect(() => {
    if (!successMessage) return
    const t = setTimeout(() => setSuccessMessage(''), 5000)
    return () => clearTimeout(t)
  }, [successMessage])

  const refetch = () => {
    fetchId.current++
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '12', ...filters })
    fetch(`/api/projects?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setProjects(data.data)
          setTotal(data.total)
          setTotalPages(data.totalPages)
        }
      })
      .finally(() => setLoading(false))
  }

  const handleCreate = async (form: FormData) => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (data.success) {
      setFormOpen(false)
      setEditingProject(null)
      setSuccessMessage('Project created successfully.')
      refetch()
      return {}
    }
    return { error: data.error }
  }

  const handleEdit = async (form: FormData) => {
    if (!editingProject?.id) return { error: 'No project selected' }
    const res = await fetch(`/api/projects/${editingProject.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (data.success) {
      refetch()
      return {}
    }
    return { error: data.error }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return { error: 'No project selected' }
    const res = await fetch(`/api/projects/${deleteTarget.id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) {
      setDeleteTarget(null)
      refetch()
      return {}
    }
    return { error: data.error }
  }

  const openCreateForm = (template?: Template) => {
    setEditingProject(null)
    const form: FormData = {
      name: '',
      description: '',
      status: template?.defaultStatus || 'ACTIVE',
      priority: template?.defaultPriority || 'MEDIUM',
      dueDate: '',
      templateId: template?.id || '',
    }
    setEditingProject({ form })
    setFormOpen(true)
    setShowTemplates(false)
  }

  const openEditForm = (project: Project) => {
    setEditingProject({
      id: project.id,
      form: {
        name: project.name,
        description: project.description || '',
        status: project.status,
        priority: project.priority,
        dueDate: project.dueDate ? project.dueDate.split('T')[0] : '',
        templateId: project.template?.id || '',
      },
    })
    setFormOpen(true)
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Projects</h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">{total} total projects</p>
        </div>
        <div className="flex items-center gap-2">
          {templates.length > 0 && (
            <Button
              variant="outline"
              onClick={() => setShowTemplates(!showTemplates)}
              className="h-11 gap-2 rounded-xl px-5"
            >
              <Layers className="h-4 w-4" />
              Templates
            </Button>
          )}
          <Button
            variant="gradient"
            className="h-11 gap-2 rounded-xl px-5"
            onClick={() => openCreateForm()}
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </motion.div>

      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span className="flex-1 text-emerald-600 dark:text-emerald-400">{successMessage}</span>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {showTemplates && templates.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          <TemplateGallery
            templates={templates}
            onSelect={(tpl) => openCreateForm(tpl.id ? tpl : undefined)}
            selectedId={editingProject?.form.templateId}
          />
        </motion.div>
      )}

      <ProjectFilters filters={filters} onChange={setFilters} total={total} />

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="py-24 text-center">
          <div className="bg-muted/50 border-border/50 mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border">
            <Plus className="text-muted-foreground/60 h-7 w-7" />
          </div>
          <h3 className="mb-1.5 text-xl font-semibold tracking-tight">No projects found</h3>
          <p className="text-muted-foreground/70 mb-8 text-sm">
            {filters.search || filters.status || filters.priority
              ? 'Try adjusting your filters'
              : 'Get started by creating your first project'}
          </p>
          {!filters.search && !filters.status && !filters.priority && (
            <Button
              variant="gradient"
              className="h-12 gap-2 rounded-xl px-7"
              onClick={() => openCreateForm()}
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {projects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={() => openEditForm(project)}
                onDelete={() => setDeleteTarget(project)}
                index={i}
              />
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} total={total} onChange={setPage} />
        </>
      )}

      <ProjectForm
        key={formOpen ? editingProject?.id || 'create' : 'closed'}
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingProject(null)
        }}
        onSubmit={editingProject?.id ? handleEdit : handleCreate}
        initialData={editingProject?.id ? editingProject.form : null}
        templates={templates}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        projectName={deleteTarget?.name || ''}
      />
    </div>
  )
}
