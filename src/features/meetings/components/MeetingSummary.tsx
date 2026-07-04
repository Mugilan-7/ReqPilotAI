'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Loader2, FileText, BarChart3, Clock, MessageSquare, BookOpen } from 'lucide-react'

interface MeetingSummaryData {
  summary: string
  stats: {
    totalMessages: number
    userMessages: number
    totalWords: number
    duration: number
  }
}

interface MeetingSummaryProps {
  meetingId: string
  onClose: () => void
}

export function MeetingSummary({ meetingId, onClose }: MeetingSummaryProps) {
  const [summary, setSummary] = useState<MeetingSummaryData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/meetings/${meetingId}/summary`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setSummary(data.data)
      } else {
        setError(data.error || 'Failed to generate summary')
      }
    } catch {
      setError('Failed to generate summary')
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}m ${s}s`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-border/50 bg-card overflow-hidden rounded-2xl border"
    >
      <div className="border-border/50 flex items-center justify-between border-b px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
            <FileText className="h-4 w-4 text-purple-500" />
          </div>
          <h3 className="text-sm font-semibold">Meeting Summary</h3>
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground text-xs transition-colors"
        >
          Close
        </button>
      </div>

      <div className="p-5">
        {!summary && !loading && (
          <div className="py-6 text-center">
            <BarChart3 className="text-muted-foreground/30 mx-auto mb-3 h-10 w-10" />
            <p className="text-muted-foreground mb-4 text-sm">
              Generate an AI summary of the meeting including key topics, decisions, and action
              items.
            </p>
            <button
              onClick={generate}
              className="h-11 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 text-sm font-medium text-white transition-all hover:from-purple-500 hover:to-blue-500"
            >
              Generate Summary
            </button>
          </div>
        )}

        {loading && (
          <div className="py-8 text-center">
            <Loader2 className="text-muted-foreground mx-auto mb-3 h-8 w-8 animate-spin" />
            <p className="text-muted-foreground text-sm">Analyzing conversation...</p>
          </div>
        )}

        {error && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive mb-4 rounded-lg border px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {summary && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: MessageSquare, label: 'Messages', value: summary.stats.totalMessages },
                { icon: BookOpen, label: 'Words', value: summary.stats.totalWords },
                { icon: Clock, label: 'Duration', value: formatDuration(summary.stats.duration) },
                { icon: BarChart3, label: 'Topics', value: summary.stats.userMessages },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-muted/30 border-border/50 rounded-xl border p-3 text-center"
                >
                  <stat.icon className="text-muted-foreground/60 mx-auto mb-1 h-4 w-4" />
                  <div className="text-lg font-bold tabular-nums">{stat.value}</div>
                  <div className="text-muted-foreground/60 text-[10px]">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary.summary}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
