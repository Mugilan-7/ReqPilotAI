'use client'

import { motion } from 'framer-motion'

interface VoiceWaveProps {
  amplitude: number
  isActive: boolean
  isSpeechDetected: boolean
}

const BAR_COUNT = 32

const BAR_HEIGHTS = Array.from({ length: BAR_COUNT }, (_, i) => ({
  i,
  dist: Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2),
}))

function getDurations(): number[] {
  const durations: number[] = []
  for (let i = 0; i < BAR_COUNT; i++) {
    // Deterministic pseudo-random based on index to avoid hydration mismatch
    const seed = (i * 7 + 13) % 100
    durations.push(0.15 + (seed / 100) * 0.1)
  }
  return durations
}

const DURATIONS = getDurations()

export function VoiceWave({ amplitude, isActive, isSpeechDetected }: VoiceWaveProps) {
  return (
    <div className="relative flex h-32 items-center justify-center">
      <svg
        viewBox="0 0 200 80"
        className="absolute inset-0 h-full w-full opacity-20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="wave-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(147, 51, 234)" />
            <stop offset="50%" stopColor="rgb(59, 130, 246)" />
            <stop offset="100%" stopColor="rgb(147, 51, 234)" />
          </linearGradient>
        </defs>
        <motion.path
          d={generateWavePath(amplitude, isSpeechDetected)}
          fill="none"
          stroke="url(#wave-gradient)"
          strokeWidth="1.5"
          animate={{
            d: [
              generateWavePath(amplitude * 0.8, isSpeechDetected),
              generateWavePath(amplitude * 1.2, isSpeechDetected),
              generateWavePath(amplitude * 0.8, isSpeechDetected),
            ],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      <div className="z-10 flex h-24 items-center gap-[3px]">
        {BAR_HEIGHTS.map(({ i, dist }) => {
          const baseHeight = isActive ? 4 + (1 - dist) * 20 : 2
          const dynamicHeight = isSpeechDetected
            ? baseHeight + amplitude * 40 * (1 - dist * 0.5)
            : baseHeight

          return (
            <motion.div
              key={i}
              className="w-[4px] rounded-full bg-gradient-to-t from-purple-500 to-blue-500"
              animate={{
                height: `${Math.max(2, dynamicHeight)}px`,
                opacity: isActive ? (isSpeechDetected ? 0.6 + amplitude * 0.4 : 0.4) : 0.15,
              }}
              transition={{
                height: {
                  duration: DURATIONS[i],
                  ease: 'easeOut',
                },
                opacity: { duration: 0.3 },
              }}
            />
          )
        })}
      </div>

      {!isActive && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-muted-foreground/60 text-xs">Voice wave inactive</p>
        </div>
      )}
    </div>
  )
}

function generateWavePath(amplitude: number, isSpeech: boolean): string {
  const w = 200
  const h = 80
  const amp = isSpeech ? 5 + amplitude * 25 : 2 + amplitude * 5
  const points: string[] = []

  for (let x = 0; x <= w; x += 2) {
    const normalizedX = (x / w) * Math.PI * 4
    const y = h / 2 + Math.sin(normalizedX) * amp + Math.sin(normalizedX * 2.3) * amp * 0.4
    points.push(`${x},${y}`)
  }

  return `M0,40 Q${points.slice(1, 20).join(' ')} T${w},40`
}
