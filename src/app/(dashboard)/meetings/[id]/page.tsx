'use client'

import { useState, useEffect, useRef, use } from 'react'
import Link from 'next/link'
import { VoiceWave } from '@/features/meetings/components/VoiceWave'
import { MeetingControls } from '@/features/meetings/components/MeetingControls'
import { MeetingConversation } from '@/features/meetings/components/MeetingConversation'
import { MeetingSummary } from '@/features/meetings/components/MeetingSummary'
import { useVoiceMeeting } from '@/features/meetings/hooks/useVoiceMeeting'
import { ArrowLeft, Loader2, FileText, Clock, MessageSquare, Send } from 'lucide-react'

interface Message {
  id: string
  role: string
  content: string
  createdAt: string
}

export default function LiveMeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [meeting, setMeeting] = useState<{
    title: string
    status: string
    duration: number
    summary: string | null
  } | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [textInput, setTextInput] = useState('')
  const [showSummary, setShowSummary] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const durationRef = useRef(0)

  useEffect(() => {
    fetch(`/api/meetings/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setMeeting(data.data)
          setMessages(data.data.transcripts || [])
          durationRef.current = data.data.duration || 0
          setElapsed(data.data.duration || 0)
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (meeting?.status === 'ACTIVE') {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1)
        durationRef.current += 1
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [meeting?.status])

  const saveMessage = async (role: string, content: string) => {
    try {
      const res = await fetch(`/api/meetings/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, content }),
      })
      const data = await res.json()
      if (data.success) {
        setMessages((prev) => [...prev, data.data])
      }
    } catch {}
  }

  const updateStatus = async (status: string) => {
    const res = await fetch(`/api/meetings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const data = await res.json()
    if (data.success) {
      setMeeting((prev) => (prev ? { ...prev, status, duration: data.data.duration } : prev))
      if (data.data.duration) durationRef.current = data.data.duration
    }
  }

  const handleUserTranscript = (text: string) => {
    saveMessage('user', text)
    setInterimTranscript('')
    getAiResponse(text)
  }

  const getAiResponse = async (userText: string) => {
    try {
      const res = await fetch(`/api/meetings/${id}/ai-response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userText }),
      })
      const data = await res.json()
      if (data.success && data.data.content) {
        setMessages((prev) => [...prev, data.data])
        speak(data.data.content)
      }
    } catch {}
  }

  const {
    isListening,
    isPaused,
    isSpeaking,
    amplitude,
    isSpeechDetected,
    error,
    start,
    stop,
    pause,
    resume,
    speak,
    stopSpeaking,
  } = useVoiceMeeting({
    onTranscript: handleUserTranscript,
    onInterimTranscript: (text) => setInterimTranscript(text),
  })

  const handleStart = async () => {
    await updateStatus('ACTIVE')
    start()
  }

  const handleStop = async () => {
    stop()
    await updateStatus('COMPLETED')
    if (timerRef.current) clearInterval(timerRef.current)
  }

  const handlePause = async () => {
    pause()
    await updateStatus('PAUSED')
  }

  const handleResume = async () => {
    resume()
    await updateStatus('ACTIVE')
  }

  const handleStopSpeaking = () => {
    stopSpeaking()
  }

  const handleTextSend = (e: React.FormEvent) => {
    e.preventDefault()
    const text = textInput.trim()
    if (!text) return
    setTextInput('')
    saveMessage('user', text)
    getAiResponse(text)
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (!meeting) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-lg font-semibold">Meeting not found</h2>
        <Link href="/meetings" className="text-primary mt-2 inline-block text-sm hover:underline">
          Back to meetings
        </Link>
      </div>
    )
  }

  const isActive = isListening || isPaused

  return (
    <div className="flex h-[calc(100vh-65px)] flex-col">
      <header className="border-border/50 bg-card/30 flex h-16 shrink-0 items-center justify-between border-b px-4 backdrop-blur-sm lg:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/meetings"
            className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-sm font-semibold tracking-tight">{meeting.title}</h1>
            <div className="text-muted-foreground/60 flex items-center gap-2 text-[11px]">
              <Clock className="h-3 w-3" />
              <span className="font-mono tabular-nums">{formatTime(elapsed)}</span>
              <span className="bg-muted-foreground/30 h-1 w-1 rounded-full" />
              <MessageSquare className="h-3 w-3" />
              <span>{messages.length} messages</span>
            </div>
          </div>
        </div>

        {meeting.status === 'COMPLETED' && (
          <button
            onClick={() => setShowSummary(!showSummary)}
            className="flex h-10 items-center gap-2 rounded-xl border border-purple-500/20 bg-gradient-to-r from-purple-600/10 to-blue-600/10 px-5 text-sm font-medium text-purple-500 transition-all duration-200 hover:from-purple-600/20 hover:to-blue-600/20"
          >
            <FileText className="h-4 w-4" />
            {showSummary ? 'Hide Summary' : 'View Summary'}
          </button>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-center py-6">
          <VoiceWave
            amplitude={amplitude}
            isActive={isActive}
            isSpeechDetected={isSpeechDetected}
          />
        </div>

        {error && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive mx-4 mb-3 rounded-xl border px-4 py-3 text-center text-xs font-medium">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 pb-4 lg:px-6">
          <div className="mx-auto max-w-3xl">
            <MeetingConversation messages={messages} interimTranscript={interimTranscript} />
          </div>
        </div>

        <div className="shrink-0 px-4 pt-3 pb-8">
          <MeetingControls
            isListening={isListening}
            isPaused={isPaused}
            isSpeaking={isSpeaking}
            onStart={handleStart}
            onStop={handleStop}
            onPause={handlePause}
            onResume={handleResume}
            onStopSpeaking={handleStopSpeaking}
          />

          <form
            onSubmit={handleTextSend}
            className="mx-auto mt-4 flex max-w-3xl items-center gap-2"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                error
                  ? 'Speech not available — type your message here'
                  : 'Type a message instead of speaking…'
              }
              disabled={meeting.status === 'COMPLETED'}
              className="border-input bg-background text-foreground placeholder:text-muted-foreground/40 focus:ring-primary/30 h-11 w-full rounded-xl border px-4 text-sm transition-all duration-200 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={meeting.status === 'COMPLETED' || !textInput.trim()}
              className="bg-primary text-primary-foreground flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              title="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {showSummary && meeting.status === 'COMPLETED' && (
        <div className="shrink-0 px-4 pb-6 lg:px-6">
          <div className="mx-auto max-w-3xl">
            <MeetingSummary meetingId={id} onClose={() => setShowSummary(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
