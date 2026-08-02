'use client'

import { Search, X } from 'lucide-react'

interface Filters {
  search: string
  status: string
  priority: string
  sort: string
  order: string
}

interface ProjectFiltersProps {
  filters: Filters
  onChange: (filters: Filters) => void
  total: number
}

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
]

const priorityOptions = [
  { value: '', label: 'All Priority' },
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
]

const sortOptions = [
  { value: 'createdAt', label: 'Created' },
  { value: 'updatedAt', label: 'Updated' },
  { value: 'name', label: 'Name' },
  { value: 'status', label: 'Status' },
  { value: 'priority', label: 'Priority' },
  { value: 'progress', label: 'Progress' },
  { value: 'dueDate', label: 'Due Date' },
]

export function ProjectFilters({ filters, onChange, total }: ProjectFiltersProps) {
  void total
  const hasFilters = filters.search || filters.status || filters.priority

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative min-w-[200px] flex-1">
        <Search className="text-muted-foreground/60 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search projects..."
          className="border-input bg-background focus:ring-primary/30 h-11 w-full rounded-xl border pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">
        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="border-input bg-background focus:ring-primary/30 h-11 rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => onChange({ ...filters, priority: e.target.value })}
          className="border-input bg-background focus:ring-primary/30 h-11 rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
        >
          {priorityOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={`${filters.sort}-${filters.order}`}
          onChange={(e) => {
            const [sort, order] = e.target.value.split('-')
            onChange({ ...filters, sort, order })
          }}
          className="border-input bg-background focus:ring-primary/30 h-11 rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
        >
          {sortOptions.flatMap((opt) => [
            <option key={`${opt.value}-desc`} value={`${opt.value}-desc`}>
              {opt.label} ↓
            </option>,
            <option key={`${opt.value}-asc`} value={`${opt.value}-asc`}>
              {opt.label} ↑
            </option>,
          ])}
        </select>

        {hasFilters && (
          <button
            onClick={() =>
              onChange({ search: '', status: '', priority: '', sort: 'createdAt', order: 'desc' })
            }
            className="border-input bg-background text-muted-foreground hover:text-foreground hover:bg-accent flex h-11 w-11 items-center justify-center rounded-xl border transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
