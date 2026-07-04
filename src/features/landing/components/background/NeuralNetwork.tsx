'use client'

import { useEffect, useRef } from 'react'

interface Neuron {
  x: number
  y: number
  z: number
  ox: number
  oy: number
  oz: number
  size: number
  brightness: number
  phase: number
  orbitSpeed: number
  connections: number[]
  targetX: number
  targetY: number
  vx: number
  vy: number
}

function createNeurons(count: number, w: number, h: number): Neuron[] {
  const neurons: Neuron[] = []
  for (let i = 0; i < count; i++) {
    neurons.push({
      x: (Math.random() - 0.5) * w * 0.7,
      y: (Math.random() - 0.5) * h * 0.7,
      z: (Math.random() - 0.5) * 400,
      ox: (Math.random() - 0.5) * w * 0.7,
      oy: (Math.random() - 0.5) * h * 0.7,
      oz: (Math.random() - 0.5) * 400,
      size: 1.2 + Math.random() * 2.8,
      brightness: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      orbitSpeed: 0.0002 + Math.random() * 0.0005,
      connections: [],
      targetX: 0,
      targetY: 0,
      vx: 0,
      vy: 0,
    })
  }

  for (let i = 0; i < neurons.length; i++) {
    const distances: { idx: number; dist: number }[] = []
    for (let j = 0; j < neurons.length; j++) {
      if (i === j) continue
      const dx = neurons[i].ox - neurons[j].ox
      const dy = neurons[i].oy - neurons[j].oy
      const dz = neurons[i].oz - neurons[j].oz
      distances.push({ idx: j, dist: dx * dx + dy * dy + dz * dz })
    }
    distances.sort((a, b) => a.dist - b.dist)
    neurons[i].connections = distances.slice(0, 3 + Math.floor(Math.random() * 3)).map((d) => d.idx)
  }

  return neurons
}

function project(x: number, y: number, z: number, w: number, h: number, focal: number) {
  const scale = focal / (focal + z)
  return {
    sx: x * scale + w / 2,
    sy: y * scale + h / 2,
    scale,
  }
}

export function NeuralNetwork({
  mousePos,
  reduced = false,
}: {
  mousePos: { x: number; y: number }
  reduced?: boolean
}) {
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
    const neuronCount = reduced ? 16 : 40
    const neurons = createNeurons(neuronCount, 1200, 800)
    const focal = 700
    const mouseInfluence = 180
    const maxConnectionDist = 220

    const dataPackets: { a: number; b: number; t: number; speed: number; size: number }[] = []
    for (let i = 0; i < (reduced ? 4 : 12); i++) {
      const src = Math.floor(Math.random() * neurons.length)
      const conns = neurons[src].connections
      if (conns.length > 0) {
        dataPackets.push({
          a: src,
          b: conns[Math.floor(Math.random() * conns.length)],
          t: Math.random(),
          speed: 0.002 + Math.random() * 0.004,
          size: 1.5 + Math.random() * 2,
        })
      }
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1
      w = canvas!.width = window.innerWidth * dpr
      h = canvas!.height = window.innerHeight * dpr
      canvas!.style.width = `${window.innerWidth}px`
      canvas!.style.height = `${window.innerHeight}px`
      ctx!.scale(dpr, dpr)
      w = window.innerWidth
      h = window.innerHeight
    }

    resize()
    window.addEventListener('resize', resize)

    function draw() {
      time++
      ctx!.clearRect(0, 0, w, h)

      const mx = mousePos.x
      const my = mousePos.y
      const hasMouse = mx > 0 && my > 0

      for (let i = 0; i < neurons.length; i++) {
        const n = neurons[i]
        const t = time * n.orbitSpeed + n.phase

        n.x = n.ox + Math.sin(t * 1.1) * 35
        n.y = n.oy + Math.cos(t * 0.8) * 35
        n.z = n.oz + Math.sin(t * 0.6 + 1) * 60

        const { sx, sy } = project(n.x, n.y, n.z, w, h, focal)

        n.targetX = sx
        n.targetY = sy

        if (hasMouse) {
          const dx = sx - mx
          const dy = sy - my
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < mouseInfluence) {
            const force = (1 - dist / mouseInfluence) * 0.25
            n.targetX = sx + dx * force
            n.targetY = sy + dy * force
          }
        }

        n.vx += (n.targetX - n.x - n.vx * 0.5) * 0.04
        n.vy += (n.targetY - n.y - n.vy * 0.5) * 0.04
        n.x += n.vx
        n.y += n.vy
      }

      const baseAlpha = reduced ? 0.12 : 0.2

      for (let i = 0; i < neurons.length; i++) {
        const a = neurons[i]
        for (const j of a.connections) {
          const b = neurons[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dz = (a.z - b.z) * 0.3
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

          if (dist < maxConnectionDist) {
            const strength = 1 - dist / maxConnectionDist
            const pulse = Math.sin(time * 0.003 + i + j) * 0.2 + 0.8
            const opacity = strength * pulse * baseAlpha * 0.4

            let mouseBrightness = 0
            if (hasMouse) {
              const mdx = (a.x + b.x) / 2 - mx
              const mdy = (a.y + b.y) / 2 - my
              const mDist = Math.sqrt(mdx * mdx + mdy * mdy)
              if (mDist < mouseInfluence * 1.5) {
                mouseBrightness = (1 - mDist / (mouseInfluence * 1.5)) * 0.4
              }
            }

            ctx!.beginPath()
            ctx!.moveTo(a.x, a.y)
            ctx!.lineTo(b.x, b.y)
            ctx!.strokeStyle = `rgba(168,85,247,${opacity + mouseBrightness})`
            ctx!.lineWidth = strength * 1.0
            ctx!.stroke()
          }
        }
      }

      for (const n of neurons) {
        const pulse = Math.sin(time * 0.002 + n.phase) * 0.25 + 0.75
        const s = project(n.x, n.y, n.z, w, h, focal)
        const depthScale = s.scale

        let glow = 0
        if (hasMouse) {
          const dx = n.x - mx
          const dy = n.y - my
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < mouseInfluence) {
            glow = (1 - dist / mouseInfluence) * 0.5
          }
        }

        const brightness = n.brightness * pulse * depthScale + glow
        const size = n.size * depthScale

        if (brightness > 0.15) {
          ctx!.beginPath()
          ctx!.arc(n.x, n.y, size * 3, 0, Math.PI * 2)
          ctx!.fillStyle = `rgba(168,85,247,${brightness * 0.08})`
          ctx!.fill()
        }

        ctx!.beginPath()
        ctx!.arc(n.x, n.y, size, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(168,85,247,${brightness})`
        ctx!.fill()

        if (brightness > 0.35) {
          ctx!.beginPath()
          ctx!.arc(n.x, n.y, size * 2, 0, Math.PI * 2)
          ctx!.fillStyle = `rgba(168,85,247,${brightness * 0.12})`
          ctx!.fill()
        }
      }

      for (const pkt of dataPackets) {
        const a = neurons[pkt.a]
        const b = neurons[pkt.b]
        if (!a || !b) continue
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 2) continue
        pkt.t += pkt.speed
        if (pkt.t > 1) {
          pkt.t = 0
          pkt.a = pkt.b
          const conns = neurons[pkt.a].connections
          if (conns.length > 0) {
            pkt.b = conns[Math.floor(Math.random() * conns.length)]
          }
        }
        const px = a.x + dx * pkt.t
        const py = a.y + dy * pkt.t
        const pulse = Math.sin(time * 0.01 + pkt.t * 4) * 0.3 + 0.7
        ctx!.beginPath()
        ctx!.arc(px, py, pkt.size, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(168,85,247,${pulse * 0.7})`
        ctx!.fill()
        ctx!.beginPath()
        ctx!.arc(px, py, pkt.size * 2.5, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(168,85,247,${pulse * 0.15})`
        ctx!.fill()
      }

      if (hasMouse) {
        const ripple = Math.sin(time * 0.015) * 0.5 + 0.5
        ctx!.beginPath()
        ctx!.arc(mx, my, 40 + ripple * 30, 0, Math.PI * 2)
        ctx!.strokeStyle = `rgba(168,85,247,${ripple * 0.05})`
        ctx!.lineWidth = 1.5
        ctx!.stroke()

        ctx!.beginPath()
        ctx!.arc(mx, my, 80 + ripple * 40, 0, Math.PI * 2)
        ctx!.strokeStyle = `rgba(168,85,247,${ripple * 0.03})`
        ctx!.lineWidth = 1
        ctx!.stroke()
      }

      animationId = requestAnimationFrame(draw)
    }

    animationId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [mousePos, reduced])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      style={{ maskImage: 'radial-gradient(ellipse at center, black, transparent 65%)' }}
    />
  )
}
