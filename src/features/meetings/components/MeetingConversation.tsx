'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { User, Sparkles, Mic } from 'lucide-react'

interface Message {
  id: string
  role: string
  content: string
  createdAt: string
}

interface MeetingConversationProps {
  messages: Message[]
  interimTranscript?: string
}

export function MeetingConversation({ messages, interimTranscript }: MeetingConversationProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, interimTranscript])

  if (messages.length === 0 && !interimTranscript) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
            <Mic className="h-6 w-6 text-purple-500" />
          </div>
          <p className="text-muted-foreground text-sm">Start the meeting and begin speaking</p>
          <p className="text-muted-foreground/60 mt-1 text-xs">
            Your transcript will appear here in real-time
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {messages.map((msg, i) => (
        <motion.div
          key={msg.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.02, duration: 0.2, ease: 'easeOut' }}
          className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}
        >
          {msg.role !== 'user' && (
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-500">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
          )}

          <div
            className={cn(
              'max-w-[80%] rounded-2xl px-4 py-3',
              msg.role === 'user'
                ? 'bg-primary text-primary-foreground rounded-br-md'
                : 'bg-card border-border/50 rounded-bl-md border',
            )}
          >
            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            <p className="mt-1.5 text-[10px] opacity-50">
              {new Date(msg.createdAt).toLocaleTimeString()}
            </p>
          </div>

          {msg.role === 'user' && (
            <div className="bg-muted mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
              <User className="text-muted-foreground h-4 w-4" />
            </div>
          )}
        </motion.div>
      ))}

      {interimTranscript && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-end gap-3"
        >
          <div className="bg-primary/50 text-primary-foreground max-w-[80%] rounded-2xl rounded-br-md px-4 py-3">
            <p className="text-sm opacity-80">
              {interimTranscript}
              <span className="bg-primary-foreground/60 ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm align-middle" />
            </p>
          </div>
          <div className="bg-muted mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
            <User className="text-muted-foreground h-4 w-4" />
          </div>
        </motion.div>
      )}

      <div ref={endRef} />
    </div>
  )
}
