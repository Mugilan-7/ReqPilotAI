'use client'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

interface SuggestedRepliesProps {
  questions: string[]
  onSelect: (question: string) => void
  disabled: boolean
}

export function SuggestedReplies({ questions, onSelect, disabled }: SuggestedRepliesProps) {
  if (questions.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.3 }}
      className="space-y-2"
    >
      <p className="text-muted-foreground/60 text-[10px] font-medium tracking-wider uppercase">
        Suggested questions
      </p>
      <div className="flex flex-wrap gap-2">
        {questions.map((q, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + i * 0.05, duration: 0.2 }}
            onClick={() => !disabled && onSelect(q)}
            disabled={disabled}
            className="group border-border/50 bg-card text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 flex items-center gap-2 rounded-xl border px-4 py-2 text-xs transition-all disabled:pointer-events-none disabled:opacity-50"
          >
            <span className="text-left">{q}</span>
            <ArrowRight className="-ml-2 h-3 w-3 shrink-0 opacity-0 transition-all group-hover:ml-0 group-hover:opacity-100" />
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}
