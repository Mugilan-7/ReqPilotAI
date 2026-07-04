'use client'

import { motion } from 'framer-motion'

const illustrations = {
  projects: (
    <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
      <rect
        x="10"
        y="8"
        width="60"
        height="16"
        rx="3"
        className="fill-purple-500/10 stroke-purple-500/20"
        strokeWidth="1"
      />
      <rect
        x="10"
        y="32"
        width="60"
        height="16"
        rx="3"
        className="fill-blue-500/10 stroke-blue-500/20"
        strokeWidth="1"
      />
      <rect
        x="10"
        y="56"
        width="60"
        height="16"
        rx="3"
        className="fill-emerald-500/10 stroke-emerald-500/20"
        strokeWidth="1"
      />
      <line
        x1="20"
        y1="16"
        x2="50"
        y2="16"
        className="stroke-purple-500/30"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="40"
        x2="55"
        y2="40"
        className="stroke-blue-500/30"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="64"
        x2="45"
        y2="64"
        className="stroke-emerald-500/30"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="62" cy="16" r="2" className="fill-purple-400/40" />
      <circle cx="62" cy="40" r="2" className="fill-blue-400/40" />
      <circle cx="62" cy="64" r="2" className="fill-emerald-400/40" />
    </svg>
  ),
  documents: (
    <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
      <rect
        x="22"
        y="10"
        width="36"
        height="48"
        rx="3"
        className="fill-purple-500/10 stroke-purple-500/20"
        strokeWidth="1"
      />
      <rect x="30" y="22" width="20" height="2" rx="1" className="fill-purple-500/30" />
      <rect x="30" y="28" width="16" height="2" rx="1" className="fill-purple-500/20" />
      <rect x="30" y="34" width="18" height="2" rx="1" className="fill-purple-500/20" />
      <rect x="30" y="40" width="14" height="2" rx="1" className="fill-purple-500/20" />
      <rect x="30" y="46" width="12" height="2" rx="1" className="fill-purple-500/15" />
      <path
        d="M34 10v-4a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v4"
        className="stroke-purple-500/30"
        strokeWidth="1"
      />
    </svg>
  ),
  templates: (
    <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
      <rect
        x="14"
        y="14"
        width="22"
        height="22"
        rx="4"
        className="fill-purple-500/10 stroke-purple-500/20"
        strokeWidth="1"
      />
      <rect
        x="44"
        y="14"
        width="22"
        height="22"
        rx="4"
        className="fill-blue-500/10 stroke-blue-500/20"
        strokeWidth="1"
      />
      <rect
        x="14"
        y="44"
        width="22"
        height="22"
        rx="4"
        className="fill-emerald-500/10 stroke-emerald-500/20"
        strokeWidth="1"
      />
      <rect
        x="44"
        y="44"
        width="22"
        height="22"
        rx="4"
        className="fill-amber-500/10 stroke-amber-500/20"
        strokeWidth="1"
      />
      <line
        x1="25"
        y1="25"
        x2="25"
        y2="25"
        className="stroke-purple-400/40"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="55"
        y1="25"
        x2="55"
        y2="25"
        className="stroke-blue-400/40"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ),
  chats: (
    <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
      <rect
        x="14"
        y="14"
        width="52"
        height="40"
        rx="6"
        className="fill-purple-500/10 stroke-purple-500/20"
        strokeWidth="1"
      />
      <line
        x1="24"
        y1="26"
        x2="50"
        y2="26"
        className="stroke-purple-500/30"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="34"
        x2="56"
        y2="34"
        className="stroke-purple-500/20"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="42"
        x2="42"
        y2="42"
        className="stroke-purple-500/15"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M30 54l-6 8h26"
        className="stroke-purple-500/25"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="26" r="2" className="fill-purple-400/40" />
    </svg>
  ),
}

export type EmptyStateType = keyof typeof illustrations

interface EmptyStateProps {
  type: EmptyStateType
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ type, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center py-16 text-center sm:py-20"
    >
      <div className="mb-6 h-20 w-20 sm:h-24 sm:w-24">{illustrations[type]}</div>
      <h3 className="text-foreground/80 mb-2 text-lg font-bold tracking-tight sm:text-xl">
        {title}
      </h3>
      <p className="text-muted-foreground/60 mb-6 max-w-xs text-sm">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-purple-500/30"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          {action.label}
        </button>
      )}
    </motion.div>
  )
}
