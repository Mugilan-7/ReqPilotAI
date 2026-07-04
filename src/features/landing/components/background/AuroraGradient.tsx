'use client'

import { useEffect, useRef } from 'react'

const PALETTES = [
  { r: 140, g: 70, b: 255 },
  { r: 99, g: 102, b: 241 },
  { r: 168, g: 50, b: 255 },
  { r: 59, g: 130, b: 246 },
  { r: 120, g: 60, b: 220 },
  { r: 139, g: 92, b: 246 },
  { r: 80, g: 40, b: 200 },
  { r: 56, g: 189, b: 248 },
]

interface AuroraWave {
  y: number
  amplitude: number
  frequency: number
  speed: number
  phase: number
  color: { r: number; g: number; b: number }
  alpha: number
  width: number
}

export function AuroraGradient({ mousePos }: { mousePos: { x: number; y: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let w = 0
    let h = 0
    let time = 0

    const waves: AuroraWave[] = Array.from({ length: 8 }, (_, i) => ({
      y: 10 + Math.random() * 80,
      amplitude: 30 + Math.random() * 100,
      frequency: 0.001 + Math.random() * 0.005,
      speed: 0.1 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
      color: PALETTES[i % PALETTES.length],
      alpha: 0.02 + Math.random() * 0.03,
      width: 1 + Math.random() * 3,
    }))

    function resize() {
      w = canvas!.width = window.innerWidth
      h = canvas!.height = window.innerHeight
    }

    resize()
    window.addEventListener('resize', resize)

    function draw() {
      time++
      ctx!.clearRect(0, 0, w, h)

      const mx = mousePos.x
      const my = mousePos.y
      const hasMouse = mx > 0 && my > 0

      for (const wave of waves) {
        ctx!.beginPath()

        for (let x = 0; x <= w; x += 2) {
          const baseY = (wave.y / 100) * h
          const t = time * 0.01 * wave.speed + wave.phase
          const waveOffset = Math.sin(x * wave.frequency + t) * wave.amplitude
          const slowWave = Math.sin(x * wave.frequency * 0.3 + t * 0.5) * wave.amplitude * 0.5
          const microWave = Math.sin(x * wave.frequency * 0.15 + t * 0.3) * wave.amplitude * 0.25
          let y = baseY + waveOffset + slowWave + microWave

          if (hasMouse) {
            const dx = x - mx
            const dy = y - my
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist < 300) {
              const force = (1 - dist / 300) * 40
              y += (dy < 0 ? -1 : 1) * force * 0.5
            }
          }

          if (x === 0) {
            ctx!.moveTo(x, y)
          } else {
            ctx!.lineTo(x, y)
          }
        }

        const gradient = ctx!.createLinearGradient(0, 0, 0, h)
        gradient.addColorStop(0, `rgba(${wave.color.r},${wave.color.g},${wave.color.b},0)`)
        gradient.addColorStop(
          0.25,
          `rgba(${wave.color.r},${wave.color.g},${wave.color.b},${wave.alpha})`,
        )
        gradient.addColorStop(
          0.5,
          `rgba(${wave.color.r},${wave.color.g},${wave.color.b},${wave.alpha * 1.2})`,
        )
        gradient.addColorStop(
          0.75,
          `rgba(${wave.color.r},${wave.color.g},${wave.color.b},${wave.alpha * 0.8})`,
        )
        gradient.addColorStop(1, `rgba(${wave.color.r},${wave.color.g},${wave.color.b},0)`)

        ctx!.strokeStyle = gradient
        ctx!.lineWidth = wave.width
        ctx!.stroke()
      }

      animationId = requestAnimationFrame(draw)
    }

    animationId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [mousePos])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      style={{ filter: 'blur(50px)', opacity: 0.6 }}
    />
  )
}
