'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Plus, MessageSquare, Trash2, Sparkles } from 'lucide-react'

interface Chat {
  id: string
  title: string
  createdAt: string
  messages: { content: string; role: string }[]
}

interface ChatSidebarProps {
  chats: Chat[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
}

export function ChatSidebar({ chats, activeId, onSelect, onNew, onDelete }: ChatSidebarProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-border/50 border-b p-4">
        <button
          onClick={onNew}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-sm font-medium text-white transition-all hover:from-purple-500 hover:to-blue-500"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </button>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {chats.length === 0 && (
          <div className="px-4 py-12 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10">
              <Sparkles className="h-5 w-5 text-purple-500" />
            </div>
            <p className="text-muted-foreground text-sm">No conversations yet</p>
            <p className="text-muted-foreground/60 mt-1 text-xs">Start a new chat to begin</p>
          </div>
        )}
        {chats.map((chat, i) => (
          <motion.button
            key={chat.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.02, duration: 0.2 }}
            onClick={() => onSelect(chat.id)}
            className={cn(
              'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
              activeId === chat.id
                ? 'bg-accent text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/50',
            )}
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate text-sm">{chat.title}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(chat.id)
              }}
              className="hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-0 transition-all group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </motion.button>
        ))}
      </div>

      <div className="border-border/50 border-t p-3">
        <p className="text-muted-foreground/40 text-center text-[10px]">
          {chats.length} conversation{chats.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  )
}
