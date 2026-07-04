'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const bars = 48
const barData = Array.from({ length: bars }, () => ({ height: 0 }))

const conversation = [
  {
    speaker: 'user',
    text: 'We need to build a real-time collaboration feature for our document editor.',
  },
  {
    speaker: 'ai',
    text: 'Got it. Let me clarify — simultaneous multi-user editing with conflict resolution?',
  },
  { speaker: 'user', text: 'Exactly. Google Docs style, with offline support.' },
  {
    speaker: 'ai',
    text: 'Let me define the scope. CRDT-based sync, presence awareness, and offline queue.',
  },
  { speaker: 'user', text: 'Yes, and we need permissions per document.' },
  { speaker: 'ai', text: "Role-based access: owner, editor, viewer. I'll draft user stories." },
  { speaker: 'user', text: 'Perfect. Version history would be great too.' },
  { speaker: 'ai', text: 'Auto-save with version tree. Generating requirements document now.' },
]

const colors = {
  user: {
    bg: 'from-blue-500/20 to-indigo-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-300',
    dot: 'bg-blue-400',
    glow: 'rgba(59,130,246,0.15)',
  },
  ai: {
    bg: 'from-purple-500/20 to-pink-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-300',
    dot: 'bg-purple-400',
    glow: 'rgba(168,85,247,0.15)',
  },
}

function Waveform({ speaker }: { speaker: 'user' | 'ai' }) {
  const [heights, setHeights] = useState(new Float32Array(bars).fill(0))

  useEffect(() => {
    let frame: number
    const animate = () => {
      setHeights((prev) => {
        const next = new Float32Array(prev)
        for (let i = 0; i < bars; i++) {
          const target = Math.random() * (speaker === 'ai' ? 32 : 24) + 4
          next[i] += (target - next[i]) * 0.08
        }
        return next
      })
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [speaker])

  return (
    <svg viewBox={`0 0 ${bars * 2} 48`} className="h-12 w-32 sm:w-48" preserveAspectRatio="none">
      {barData.map((_, i) => (
        <rect
          key={i}
          x={i * 2}
          y={24 - heights[i] / 2}
          width={1.2}
          height={heights[i]}
          rx={0.6}
          fill={speaker === 'ai' ? '#a855f7' : '#3b82f6'}
          opacity={0.3 + (heights[i] / 40) * 0.7}
        />
      ))}
    </svg>
  )
}

function LiveTranscription() {
  const [visible, setVisible] = useState<number[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentIndex >= conversation.length) return
    const timeout = setTimeout(
      () => {
        setVisible((prev) => [...prev, currentIndex])
        setCurrentIndex((c) => c + 1)
        requestAnimationFrame(() => {
          if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
          }
        })
      },
      1600 + Math.random() * 1200,
    )
    return () => clearTimeout(timeout)
  }, [currentIndex])

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 scrollbar-thin space-y-3 overflow-y-auto px-4">
      <AnimatePresence>
        {visible.map((i) => {
          const msg = conversation[i]
          const isUser = msg.speaker === 'user'
          const c = colors[msg.speaker as 'user' | 'ai']
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={`flex ${isUser ? 'justify-start' : 'justify-end'} items-end gap-2`}
            >
              {isUser && (
                <div
                  className={`h-6 w-6 rounded-full ${c.dot} flex shrink-0 items-center justify-center`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3 w-3 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl bg-gradient-to-br px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${c.bg} border ${c.border} shadow-sm backdrop-blur-md`}
              >
                <span className={c.text}>{msg.text}</span>
              </div>
              {!isUser && (
                <div
                  className={`h-6 w-6 rounded-full ${c.dot} flex shrink-0 items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3 w-3 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 2a4 4 0 0 0-4 4v1H6a3 3 0 0 0 0 6h.5" />
                    <path d="M12 2a4 4 0 0 1 4 4v1h2a3 3 0 0 1 0 6h-.5" />
                    <path d="M6 13a3 3 0 0 0 3 3h1v4a2 2 0 0 0 2 2v-8" />
                    <path d="M18 13a3 3 0 0 1-3 3h-1v4a2 2 0 0 1-2 2v-8" />
                  </svg>
                </div>
              )}
            </motion.div>
          )
        })}
      </AnimatePresence>
      {currentIndex < conversation.length && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-muted-foreground/30 flex items-center gap-2 px-1 pb-2 text-[10px]"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-purple-500" />
          </span>
          AI is listening...
        </motion.div>
      )}
    </div>
  )
}

function VoiceCircle({ speaker, label }: { speaker: 'user' | 'ai'; label: string }) {
  const c = colors[speaker]

  return (
    <div className="relative flex items-center justify-center">
      {/* Orbital rings */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: `${40 + i * 32}px`,
            height: `${40 + i * 32}px`,
            borderColor: speaker === 'ai' ? 'rgba(168,85,247,0.08)' : 'rgba(59,130,246,0.08)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6 + i * 2, repeat: Infinity, ease: 'linear' }}
        >
          <motion.div
            className={`absolute -top-1 left-1/2 h-1.5 w-1.5 rounded-full ${c.dot}`}
            style={{ boxShadow: `0 0 6px ${c.glow}` }}
          />
        </motion.div>
      ))}
      {/* Avatar circle */}
      <motion.div
        className={`relative h-16 w-16 rounded-full bg-gradient-to-br sm:h-20 sm:w-20 ${c.bg} border-2 ${c.border} flex items-center justify-center shadow-xl`}
        style={{ boxShadow: `0 0 24px ${c.glow}` }}
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {speaker === 'user' ? (
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 text-blue-300 sm:h-8 sm:w-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 text-purple-300 sm:h-8 sm:w-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        )}
      </motion.div>
      <span className="text-muted-foreground/40 absolute -bottom-5 text-[10px] font-medium">
        {label}
      </span>
    </div>
  )
}

export function AIMeetingPreview() {
  const [recording, setRecording] = useState(true)

  return (
    <section id="meetings" className="relative z-10 overflow-hidden py-24 sm:py-32 lg:py-40">
      {/* Floating particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-purple-400/20"
            style={{
              left: `${15 + i * 14}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -12, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.4,
            }}
          />
        ))}
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 text-center sm:mb-16"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Voice AI{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              meeting intelligence
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Speak naturally. AI captures requirements, action items, and specs in real time.
          </p>
        </motion.div>

        {/* Main voice interface */}
        <div className="overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-b from-purple-950/30 via-black/50 to-black/60 shadow-2xl shadow-purple-500/5 backdrop-blur-2xl sm:rounded-3xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-purple-500/10 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <motion.div
                  className="h-2 w-2 rounded-full bg-red-500"
                  animate={{ opacity: recording ? [1, 0.3, 1] : 0.5 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-red-500"
                  animate={{ opacity: recording ? [1, 0.3, 1] : 0.5 }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-red-500"
                  animate={{ opacity: recording ? [1, 0.3, 1] : 0.5 }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                />
              </div>
              <div>
                <h3 className="text-foreground/90 text-sm font-semibold">
                  Product Discovery Session
                </h3>
                <p className="text-muted-foreground/40 text-[10px]">Recording · 12:34 elapsed</p>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex h-7 items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 text-[10px] font-medium text-emerald-400">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                AI Processing
              </div>
            </div>
          </div>

          {/* Speaker avatars + waveform */}
          <div className="relative flex items-center justify-center gap-4 py-8 sm:gap-8 sm:py-12">
            {/* User side */}
            <div className="flex flex-col items-center gap-3">
              <VoiceCircle speaker="user" label="You" />
              <Waveform speaker="user" />
            </div>

            {/* Center icon */}
            <motion.div
              className="flex h-10 w-10 items-center justify-center rounded-full border border-purple-500/20 bg-purple-500/10"
              animate={{ scale: [1, 1.05, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-purple-400/70"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </motion.div>

            {/* AI side */}
            <div className="flex flex-col items-center gap-3">
              <VoiceCircle speaker="ai" label="ReqPilot AI" />
              <Waveform speaker="ai" />
            </div>
          </div>

          {/* Live transcription */}
          <div className="h-56 border-t border-purple-500/10 bg-black/30 sm:h-64">
            <div className="flex items-center justify-between border-b border-purple-500/5 px-5 py-2.5">
              <span className="text-muted-foreground/40 text-[10px] font-medium tracking-wider uppercase">
                Live Transcription
              </span>
              <span className="text-muted-foreground/30 font-mono text-[9px]">
                confidence 97.2%
              </span>
            </div>
            <LiveTranscription />
          </div>

          {/* Microphone button */}
          <div className="flex items-center justify-center gap-4 border-t border-purple-500/10 bg-black/20 py-5">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setRecording((r) => !r)}
              className="relative"
            >
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(168,85,247,0.2) 0%, transparent 70%)',
                }}
                animate={{
                  scale: recording ? [1, 1.3, 1] : 1,
                  opacity: recording ? [0.5, 0.8, 0.5] : 0.3,
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div
                className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 ${
                  recording
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30'
                    : 'bg-muted/50 border-border/30 border'
                }`}
              >
                {recording ? (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="6" y="2" width="12" height="20" rx="2" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="text-muted-foreground h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                  </svg>
                )}
              </div>
            </motion.button>
            <span className="text-muted-foreground/40 text-[10px] font-medium">
              {recording ? 'Recording — tap to mute' : 'Tap to start recording'}
            </span>
            <div className="ml-4 flex gap-2">
              {['End', 'Summary', 'Export'].map((btn) => (
                <button
                  key={btn}
                  className="rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-1.5 text-[10px] font-medium text-purple-400 transition-all duration-200 hover:bg-purple-500/20"
                >
                  {btn}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
