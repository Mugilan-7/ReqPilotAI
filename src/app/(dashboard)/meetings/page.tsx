'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Plus, Mic, Clock, MessageSquare, ChevronRight, Loader2 } from 'lucide-react'

interface Meeting {
  id: string
  title: string
  status: string
  summary: string | null
  duration: number
  createdAt: string
  transcripts: { content: string; role: string }[]
  _count: { transcripts: number }
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  ACTIVE: { label: 'Active', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  PAUSED: { label: 'Paused', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  COMPLETED: { label: 'Completed', color: 'text-blue-500', bg: 'bg-blue-500/10' },
}

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/meetings')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setMeetings(data.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const createMeeting = async () => {
    const now = new Date()
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]
    const title = `Requirements Discovery - ${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`
    const res = await fetch('/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
    const data = await res.json()
    if (data.success) {
      window.location.href = `/meetings/${data.data.id}`
    }
  }

  const formatDuration = (seconds: number, status: string) => {
    if (seconds <= 0 && status === 'ACTIVE') return 'In progress'
    if (seconds <= 0) return '—'
    if (seconds < 60) return `${seconds}s`
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return s > 0 ? `${m}m ${s}s` : `${m}m`
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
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
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Voice Meetings</h1>
          <p className="text-muted-foreground/70 mt-1.5 text-sm">
            Record meetings with real-time transcription
          </p>
        </div>
        <Button variant="gradient" className="h-11 gap-2 rounded-xl px-5" onClick={createMeeting}>
          <Plus className="h-4 w-4" />
          New Meeting
        </Button>
      </motion.div>

      {meetings.length === 0 ? (
        <div className="py-24 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10 shadow-sm">
            <Mic className="h-7 w-7 text-purple-500" />
          </div>
          <h3 className="mb-1.5 text-xl font-semibold tracking-tight">No meetings yet</h3>
          <p className="text-muted-foreground/70 mx-auto mb-8 max-w-sm text-sm leading-relaxed">
            Start a voice meeting to capture conversations with real-time transcription and
            AI-powered summaries.
          </p>
          <Button variant="gradient" className="h-12 gap-2 rounded-xl px-7" onClick={createMeeting}>
            <Plus className="h-4 w-4" />
            Start Your First Meeting
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          {meetings.map((meeting, i) => {
            const status = statusConfig[meeting.status] || statusConfig.COMPLETED
            return (
              <Link key={meeting.id} href={`/meetings/${meeting.id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="group border-border/50 bg-card hover:border-border/80 flex items-center gap-4 rounded-2xl border p-5 transition-all duration-300 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                    <Mic className="h-5 w-5 text-purple-500" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold tracking-tight">
                        {meeting.title}
                      </h3>
                      <span
                        className={cn(
                          'inline-flex rounded-full border border-transparent px-2 py-0.5 text-[10px] font-medium',
                          status.bg,
                          status.color,
                        )}
                      >
                        {status.label}
                      </span>
                    </div>
                    <div className="text-muted-foreground/60 mt-1.5 flex items-center gap-4 text-xs">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3" />
                        {formatDuration(meeting.duration, meeting.status)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MessageSquare className="h-3 w-3" />
                        {meeting._count.transcripts} messages
                      </span>
                      <span>{new Date(meeting.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <ChevronRight className="text-muted-foreground/30 group-hover:text-muted-foreground h-4 w-4 shrink-0 transition-colors" />
                </motion.div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
