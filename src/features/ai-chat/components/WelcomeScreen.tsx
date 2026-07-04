'use client'

import { motion } from 'framer-motion'
import { Sparkles, MessageSquare, FileText, Lightbulb, ArrowRight } from 'lucide-react'

const starters = [
  { icon: FileText, label: 'Write a PRD for a new feature' },
  { icon: Lightbulb, label: 'Analyze requirements for my project' },
  { icon: MessageSquare, label: 'Review my user stories' },
  { icon: Sparkles, label: 'Suggest best practices for my stack' },
]

interface WelcomeScreenProps {
  onSelectStarter: (text: string) => void
}

export function WelcomeScreen({ onSelectStarter }: WelcomeScreenProps) {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="w-full max-w-lg text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 shadow-lg shadow-purple-500/20">
            <Sparkles className="h-8 w-8 text-white" />
          </div>

          <h1 className="mb-2 text-2xl font-bold tracking-tight">AI Business Analyst</h1>
          <p className="text-muted-foreground mx-auto mb-8 max-w-md text-sm">
            Your intelligent partner for requirements analysis, documentation, and project planning.
            Ask questions, generate documents, or get insights about your project.
          </p>
        </motion.div>

        <div className="space-y-2">
          {starters.map((starter, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.3, ease: 'easeOut' }}
              onClick={() => onSelectStarter(starter.label)}
              className="group border-border/50 bg-card hover:border-primary/30 hover:bg-primary/5 flex w-full items-center gap-3 rounded-xl border px-5 py-3.5 text-left transition-all"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                <starter.icon className="h-4 w-4 text-purple-500" />
              </div>
              <span className="flex-1 text-sm font-medium">{starter.label}</span>
              <ArrowRight className="text-muted-foreground group-hover:text-primary h-4 w-4 transition-all group-hover:translate-x-0.5" />
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
