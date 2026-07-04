'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Mic, Square, Pause, Play, VolumeX } from 'lucide-react'

interface MeetingControlsProps {
  isListening: boolean
  isPaused: boolean
  isSpeaking: boolean
  onStart: () => void
  onStop: () => void
  onPause: () => void
  onResume: () => void
  onStopSpeaking: () => void
}

export function MeetingControls({
  isListening,
  isPaused,
  isSpeaking,
  onStart,
  onStop,
  onPause,
  onResume,
  onStopSpeaking,
}: MeetingControlsProps) {
  const isActive = isListening || isPaused

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center gap-3"
    >
      {!isActive ? (
        <button
          onClick={onStart}
          className="group relative flex h-12 items-center gap-3 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all hover:from-purple-500 hover:to-blue-500 hover:shadow-purple-500/30"
        >
          <Mic className="h-5 w-5" />
          Start Meeting
        </button>
      ) : (
        <>
          {isPaused ? (
            <button
              onClick={onResume}
              className="flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 text-sm font-medium text-white shadow-lg shadow-emerald-500/20 transition-all hover:from-emerald-500 hover:to-teal-500"
            >
              <Play className="h-4 w-4" />
              Resume
            </button>
          ) : (
            <button
              onClick={onPause}
              className="flex h-12 items-center gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-5 text-sm font-medium text-amber-500 transition-all hover:bg-amber-500/20"
            >
              <Pause className="h-4 w-4" />
              Pause
            </button>
          )}

          {isSpeaking && (
            <button
              onClick={onStopSpeaking}
              className="flex h-12 items-center gap-2 rounded-2xl border border-blue-500/20 bg-blue-500/10 px-5 text-sm font-medium text-blue-500 transition-all hover:bg-blue-500/20"
            >
              <VolumeX className="h-4 w-4" />
              Mute AI
            </button>
          )}

          <button
            onClick={onStop}
            className="bg-destructive/10 border-destructive/20 text-destructive hover:bg-destructive/20 flex h-12 items-center gap-2 rounded-2xl border px-5 text-sm font-medium transition-all"
          >
            <Square className="h-4 w-4" />
            End
          </button>

          <div className="bg-muted/50 flex items-center gap-2 rounded-lg px-3 py-1.5">
            <div
              className={cn(
                'h-2 w-2 rounded-full',
                isListening ? 'animate-pulse bg-emerald-500' : 'bg-amber-500',
              )}
            />
            <span className="text-muted-foreground text-[10px] font-medium">
              {isListening ? 'Listening' : 'Paused'}
            </span>
          </div>
        </>
      )}
    </motion.div>
  )
}
