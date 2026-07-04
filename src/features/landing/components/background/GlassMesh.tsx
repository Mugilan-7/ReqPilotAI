'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface GlassOrbProps {
  index: number
}

function GlassOrb({ index }: GlassOrbProps) {
  const [size] = useState(() => 120 + Math.random() * 280)
  const [x] = useState(() => Math.random() * 100)
  const [y] = useState(() => Math.random() * 100)
  const [duration] = useState(() => 18 + Math.random() * 22)
  const [delay] = useState(() => Math.random() * -20)
  const hues = [260, 220, 240, 330]
  const hue = hues[index % hues.length]

  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        background: `radial-gradient(circle at 30% 30%, hsla(${hue}, 80%, 60%, 0.12), hsla(${hue + 20}, 70%, 50%, 0.04))`,
        transform: 'translate(-50%, -50%)',
        willChange: 'transform',
      }}
      animate={{
        x: [0, 30, -20, 15, 0],
        y: [0, -25, 15, -10, 0],
        scale: [1, 1.1, 0.95, 1.05, 1],
      }}
      transition={{
        duration,
        repeat: Infinity,
        delay,
        ease: 'easeInOut',
      }}
    />
  )
}

export function GlassMesh({ reduced = false }: { reduced?: boolean }) {
  const count = reduced ? 3 : 7

  return (
    <div className="absolute inset-0" style={{ filter: 'blur(60px)' }}>
      {Array.from({ length: count }, (_, i) => (
        <GlassOrb key={i} index={i} />
      ))}
    </div>
  )
}
