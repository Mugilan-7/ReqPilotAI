export interface SerializedProjectOwner {
  id: string | null
  name: string | null
  email: string | null
  avatarUrl: string | null
}

export interface SerializedProjectTemplate {
  id: string | null
  name: string | null
  icon: string | null
}

export interface SerializedProject {
  id: string
  name: string
  description: string | null
  status: string
  priority: string
  progress: number
  dueDate: string | null
  createdAt: string | null
  updatedAt: string | null
  owner: SerializedProjectOwner | null
  template: SerializedProjectTemplate | null
  _count: { requirements: number; members: number }
  [key: string]: unknown
}

/**
 * Normalizes a project document from any source (adapter include output, legacy
 * docs, or partial payloads) into the canonical shape the UI depends on.
 *
 * - `owner` / `template` are always either an object or `null` (never a raw id).
 * - `_count` always carries numeric `requirements` and `members`.
 * - The Mongo `_id` field is never leaked.
 * - Detail-only payloads (`members`, `activityLogs`, `documents`, `meetings`,
 *   `requirements`) are passed through untouched when present.
 */
export function serializeProject(p: Record<string, unknown>): SerializedProject {
  const str = (v: unknown): string | null => (v == null ? null : String(v))

  const ownerRaw = p.owner
  const owner: SerializedProjectOwner | null =
    ownerRaw && typeof ownerRaw === 'object'
      ? {
          id: str((ownerRaw as Record<string, unknown>).id),
          name: str((ownerRaw as Record<string, unknown>).name),
          email: str((ownerRaw as Record<string, unknown>).email),
          avatarUrl: str((ownerRaw as Record<string, unknown>).avatarUrl),
        }
      : null

  const templateRaw = p.template
  const template: SerializedProjectTemplate | null =
    templateRaw && typeof templateRaw === 'object'
      ? {
          id: str((templateRaw as Record<string, unknown>).id),
          name: str((templateRaw as Record<string, unknown>).name),
          icon: str((templateRaw as Record<string, unknown>).icon),
        }
      : null

  const counts =
    p._count && typeof p._count === 'object' ? (p._count as Record<string, unknown>) : {}

  const result: SerializedProject = {
    id: String(p.id ?? ''),
    name: String(p.name ?? ''),
    description: p.description == null ? null : String(p.description),
    status: String(p.status ?? 'ACTIVE'),
    priority: String(p.priority ?? 'MEDIUM'),
    progress: typeof p.progress === 'number' ? p.progress : 0,
    dueDate: p.dueDate ? new Date(p.dueDate as string).toISOString() : null,
    createdAt: p.createdAt ? new Date(p.createdAt as string).toISOString() : null,
    updatedAt: p.updatedAt ? new Date(p.updatedAt as string).toISOString() : null,
    owner,
    template,
    _count: {
      requirements: typeof counts.requirements === 'number' ? counts.requirements : 0,
      members: typeof counts.members === 'number' ? counts.members : 0,
    },
  }

  for (const key of ['members', 'activityLogs', 'documents', 'meetings', 'requirements']) {
    const val = p[key]
    if (Array.isArray(val)) result[key] = val
  }

  return result
}
