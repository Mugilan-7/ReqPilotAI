'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

function LightRays() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(135deg, transparent 30%, rgba(168,85,247,0.03) 50%, transparent 70%),
            linear-gradient(225deg, transparent 30%, rgba(99,102,241,0.02) 50%, transparent 70%)
          `,
          backgroundSize: '200% 200%',
        }}
        animate={{
          backgroundPosition: ['0% 0%', '50% 50%', '0% 0%'],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      <motion.div
        className="absolute inset-0"
        style={{
          background: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 200px,
              rgba(168,85,247,0.01) 200px,
              rgba(168,85,247,0.01) 201px
            )
          `,
          transform: 'rotate(35deg) scale(1.5)',
        }}
        animate={{
          x: [0, -100, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  )
}

function CursorSpotlight({ mousePos }: { mousePos: { x: number; y: number } }) {
  return (
    <>
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(800px circle at ${mousePos.x}px ${mousePos.y}px, rgba(168,85,247,0.06), transparent 45%)`,
        }}
      />
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, rgba(99,102,241,0.04), transparent 40%)`,
        }}
      />
    </>
  )
}

function Sparkles() {
  const [sparkles] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1.5 + Math.random() * 2,
      delay: Math.random() * 8,
      duration: 2 + Math.random() * 4,
    })),
  )

  return (
    <div className="absolute inset-0">
      {sparkles.map((s) => (
        <motion.div
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            background: 'rgba(168,85,247,0.4)',
            boxShadow: '0 0 4px rgba(168,85,247,0.3)',
          }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

function HexagonPattern() {
  const hexSize = 40
  const hexHeight = hexSize * Math.sqrt(3)

  return (
    <div
      className="absolute inset-0 opacity-[0.015]"
      style={{
        backgroundImage: `
          <svg width="${hexSize * 3}" height="${hexHeight}" viewBox="0 0 ${hexSize * 3} ${hexHeight}" xmlns="http://www.w3.org/2000/svg">
            <path d="M${hexSize} 0 L${hexSize * 2} 0 L${hexSize * 2.5} ${hexHeight / 2} L${hexSize * 2} ${hexHeight} L${hexSize} ${hexHeight} L${hexSize / 2} ${hexHeight / 2} Z" fill="none" stroke="rgba(168,85,247,1)" strokeWidth="0.5"/>
          </svg>
        `.replace(/\s+/g, ' '),
        backgroundRepeat: 'repeat',
      }}
    />
  )
}

function NoiseTexture() {
  return (
    <div
      className="absolute inset-0 opacity-[0.015]"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '256px 256px',
        mixBlendMode: 'overlay' as const,
      }}
    />
  )
}

function GlowOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -top-1/4 -left-1/4 h-1/2 w-1/2 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(168,85,247,0.04) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-1/4 -bottom-1/4 h-1/2 w-1/2 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(99,102,241,0.03) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
    </div>
  )
}

export function Effects({
  mousePos,
  reduced = false,
}: {
  mousePos: { x: number; y: number }
  reduced?: boolean
}) {
  return (
    <>
      <GlowOrbs />
      <LightRays />
      <CursorSpotlight mousePos={mousePos} />
      {!reduced && <Sparkles />}
      {!reduced && <HexagonPattern />}
      <NoiseTexture />
    </>
  )
}
