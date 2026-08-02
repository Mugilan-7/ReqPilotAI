'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Users,
  Loader2,
  Mail,
  Shield,
  Plus,
  X,
  UserPlus,
  MailPlus,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

interface ProjectOption {
  id: string
  name: string
}

interface TeamMember {
  id: string
  projectId: string
  userId: string | null
  email: string
  name: string | null
  avatarUrl: string | null
  role: string
  status: string
  joinedAt: string | null
  createdAt: string | null
}

const ROLE_LABELS: Record<string, string> = {
  OWNER: 'Owner',
  ADMIN: 'Admin',
  BUSINESS_ANALYST: 'Business Analyst',
  DEVELOPER: 'Developer',
  VIEWER: 'Viewer',
}

const MANAGER_ROLES = ['OWNER', 'ADMIN']
const ADDABLE_ROLES = ['ADMIN', 'BUSINESS_ANALYST', 'DEVELOPER', 'VIEWER']

function initials(name: string | null, email: string) {
  const source = name || email
  return source.trim().charAt(0).toUpperCase() || '?'
}

export default function TeamPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectId, setProjectId] = useState<string>('')
  const [projectName, setProjectName] = useState('')
  const [currentUserRole, setCurrentUserRole] = useState('VIEWER')
  const [members, setMembers] = useState<TeamMember[]>([])
  const [membersLoading, setMembersLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [addOpen, setAddOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [addEmail, setAddEmail] = useState('')
  const [addRole, setAddRole] = useState('VIEWER')
  const [addError, setAddError] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeKind, setNoticeKind] = useState<'success' | 'info'>('success')

  const [roleBusy, setRoleBusy] = useState<string>('')
  const [removingId, setRemovingId] = useState<string>('')

  const initializedProject = useRef(false)

  const canManage = MANAGER_ROLES.includes(currentUserRole)

  useEffect(() => {
    fetch('/api/projects?limit=100&sort=createdAt&order=desc')
      .then((r) => r.json())
      .then((data) => {
        const list: ProjectOption[] = data.success ? data.data : []
        setProjects(list)
        const fromUrl = searchParams.get('projectId')
        const selected =
          (fromUrl && list.some((p) => p.id === fromUrl) ? fromUrl : null) || list[0]?.id || ''
        setProjectId(selected)
        setProjectsLoading(false)
        initializedProject.current = true
      })
      .catch(() => setProjectsLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!projectId) return
    router.replace(`/team?projectId=${projectId}`, { scroll: false })
  }, [projectId, router])

  const loadMembers = useCallback(async (pid: string) => {
    setMembersLoading(true)
    setLoadError('')
    try {
      const res = await fetch(`/api/projects/${pid}/members`)
      const data = await res.json()
      if (!data.success) {
        setLoadError(data.error || 'Failed to load members')
        setMembers([])
        return
      }
      setMembers(data.data.members || [])
      setProjectName(data.data.project?.name || '')
      setCurrentUserRole(data.data.currentUserRole || 'VIEWER')
    } catch {
      setLoadError('Failed to load members')
      setMembers([])
    } finally {
      setMembersLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!projectId) return
    const t = setTimeout(() => loadMembers(projectId), 0)
    return () => clearTimeout(t)
  }, [projectId, loadMembers])

  const showNotice = (message: string, kind: 'success' | 'info' = 'success') => {
    setNotice(message)
    setNoticeKind(kind)
    setTimeout(() => setNotice(''), 6000)
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addEmail.trim()) {
      setAddError('Email is required')
      return
    }
    setAdding(true)
    setAddError('')
    try {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: addEmail, role: addRole }),
      })
      const data = await res.json()
      if (!data.success) {
        setAddError(data.error || 'Member could not be added')
        return
      }
      const member: TeamMember = data.data?.member
      setAddOpen(false)
      setAddEmail('')
      setAddRole('VIEWER')
      if (member) {
        setMembers((prev) => [...prev.filter((m) => m.email !== member.email), member])
      } else {
        await loadMembers(projectId)
      }
      if (data.data?.invited) {
        showNotice(data.data.message || `Invitation sent to ${addEmail}`, 'info')
      } else {
        showNotice('Member added to the project.')
      }
    } catch {
      setAddError('Member could not be added')
    } finally {
      setAdding(false)
    }
  }

  const handleRoleChange = async (member: TeamMember, role: string) => {
    if (role === member.role) return
    setRoleBusy(member.id)
    try {
      const res = await fetch(`/api/projects/${projectId}/members/${member.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      })
      const data = await res.json()
      if (!data.success) {
        showNotice(data.error || 'Role could not be updated', 'info')
        return
      }
      setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role } : m)))
      showNotice('Member role updated.')
    } catch {
      showNotice('Role could not be updated', 'info')
    } finally {
      setRoleBusy('')
    }
  }

  const handleRemove = async (member: TeamMember) => {
    if (!confirm(`Remove ${member.name || member.email} from this project?`)) return
    setRemovingId(member.id)
    try {
      const res = await fetch(`/api/projects/${projectId}/members/${member.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!data.success) {
        showNotice(data.error || 'Member could not be removed', 'info')
        return
      }
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      showNotice('Member removed from the project.')
    } catch {
      showNotice('Member could not be removed', 'info')
    } finally {
      setRemovingId('')
    }
  }

  const selectedProject = projects.find((p) => p.id === projectId)

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Team</h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">
            Manage who can access this project
          </p>
        </div>
        {projectId && canManage && (
          <Button
            variant="gradient"
            className="h-11 gap-2 rounded-xl px-5"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Team Member
          </Button>
        )}
      </motion.div>

      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'flex items-center gap-3 rounded-xl border px-4 py-3 text-sm',
            noticeKind === 'success'
              ? 'border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-600 dark:text-emerald-400'
              : 'border-sky-500/20 bg-sky-500/[0.06] text-sky-600 dark:text-sky-400',
          )}
        >
          {noticeKind === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span className="flex-1">{notice}</span>
          <button
            onClick={() => setNotice('')}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {projectsLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="py-24 text-center">
          <div className="bg-muted/50 border-border/50 mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border">
            <Users className="text-muted-foreground/60 h-7 w-7" />
          </div>
          <h3 className="mb-1.5 text-xl font-semibold tracking-tight">No projects yet</h3>
          <p className="text-muted-foreground/70 text-sm">
            Create a project first, then invite your team members to collaborate.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <label className="text-muted-foreground mb-1.5 block text-xs font-medium tracking-wide uppercase">
                Project
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="border-input bg-background focus:ring-primary/30 h-10 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none sm:w-72"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              {members.length} member{members.length !== 1 ? 's' : ''}
              {projectName && <span className="text-muted-foreground/50">· {projectName}</span>}
            </div>
          </div>

          {loadError ? (
            <div className="py-16 text-center">
              <AlertCircle className="text-destructive mx-auto mb-3 h-8 w-8" />
              <p className="text-muted-foreground text-sm">{loadError}</p>
            </div>
          ) : membersLoading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : members.length === 0 ? (
            <div className="py-24 text-center">
              <div className="bg-muted/50 border-border/50 mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border">
                <Users className="text-muted-foreground/60 h-7 w-7" />
              </div>
              <h3 className="mb-1.5 text-xl font-semibold tracking-tight">
                You&apos;re currently the only member of this project.
              </h3>
              <p className="text-muted-foreground/70 mb-8 text-sm">
                Invite teammates to start collaborating on requirements and specifications.
              </p>
              {canManage && (
                <Button
                  variant="gradient"
                  className="h-12 gap-2 rounded-xl px-7"
                  onClick={() => setAddOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Add Team Member
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member, i) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="border-border/50 bg-card hover:border-border/80 group rounded-2xl border p-5 transition-all duration-300 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-base font-bold text-white">
                      {initials(member.name, member.email)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {member.name || member.email.split('@')[0] || 'Invited user'}
                      </p>
                      <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <Shield className="h-3 w-3" />
                      {member.status === 'INVITED' ? (
                        <span className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-600 dark:text-amber-400">
                          <Clock className="h-3 w-3" />
                          Pending invite
                        </span>
                      ) : (
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 font-medium',
                            member.role === 'OWNER'
                              ? 'border border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400'
                              : 'text-muted-foreground border border-white/10 bg-white/5',
                          )}
                        >
                          {ROLE_LABELS[member.role] || member.role}
                        </span>
                      )}
                    </span>
                    {member.status === 'INVITED' && member.joinedAt && (
                      <span className="text-muted-foreground/60 ml-auto text-xs">
                        invited {new Date(member.joinedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {member.status === 'ACTIVE' && canManage && member.role !== 'OWNER' && (
                    <div className="mt-4 flex items-center gap-2">
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member, e.target.value)}
                        disabled={roleBusy === member.id}
                        className="border-input bg-background focus:ring-primary/30 h-9 flex-1 rounded-lg border px-2.5 text-xs focus:ring-2 focus:outline-none disabled:opacity-60"
                        aria-label={`Role for ${member.email}`}
                      >
                        {ADDABLE_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleRemove(member)}
                        disabled={removingId === member.id}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex h-9 items-center gap-1 rounded-lg px-3 text-xs font-medium transition-colors disabled:opacity-60"
                      >
                        {removingId === member.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                        Remove
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {addOpen && projectId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
              onClick={() => setAddOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="border-border/50 bg-card w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl shadow-black/10">
                <div className="border-border/50 flex items-center justify-between border-b px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                      <UserPlus className="h-4 w-4 text-purple-500" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold">Add Team Member</h2>
                      {selectedProject && (
                        <p className="text-muted-foreground text-xs">to {selectedProject.name}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setAddOpen(false)}
                    className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleAdd} className="space-y-4 p-6">
                  {addError && (
                    <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-lg border px-4 py-3 text-sm">
                      {addError}
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Email *</label>
                    <input
                      type="email"
                      value={addEmail}
                      onChange={(e) => setAddEmail(e.target.value)}
                      placeholder="teammate@company.com"
                      autoFocus
                      className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Role</label>
                    <select
                      value={addRole}
                      onChange={(e) => setAddRole(e.target.value)}
                      className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-lg border px-4 text-sm focus:ring-2 focus:outline-none"
                    >
                      {ADDABLE_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-muted/40 border-border/50 text-muted-foreground flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs leading-relaxed">
                    <MailPlus className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      If the email already has a ReqPilot AI account they will be added immediately.
                      Otherwise, an invitation email will be sent to join the project.
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setAddOpen(false)}
                      className="border-input bg-background hover:bg-accent h-11 rounded-lg border px-5 text-sm font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <Button
                      type="submit"
                      variant="gradient"
                      disabled={adding}
                      className="h-11 gap-2 rounded-lg px-5"
                    >
                      {adding && <Loader2 className="h-4 w-4 animate-spin" />}
                      {adding ? 'Adding…' : 'Add Member'}
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
