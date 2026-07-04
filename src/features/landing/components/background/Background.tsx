'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { AuroraGradient } from './AuroraGradient'
import { GlassMesh } from './GlassMesh'
import { DigitalGrid } from './DigitalGrid'
import { NeuralNetwork } from './NeuralNetwork'
import { FloatingElements } from './FloatingElements'
import { Effects } from './Effects'

export function Background() {
  const [mousePos, setMousePos] = useState({ x: -999, y: -999 })
  const [isLowEnd, setIsLowEnd] = useState(false)
  const [mounted, setMounted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()
  const parallaxY = useTransform(scrollY, [0, 1000], [0, 40])

  useEffect(() => {
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory
    const cores = navigator.hardwareConcurrency
    const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent)
    const lowMemory = typeof mem === 'number' && mem < 4
    const lowCores = typeof cores === 'number' && cores < 4
    const id = requestAnimationFrame(() => {
      setMounted(true)
      setIsLowEnd(isMobile || lowMemory || lowCores)
    })

    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouse, { passive: true })
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('mousemove', handleMouse)
    }
  }, [])

  if (!mounted) {
    return <div className="bg-background pointer-events-none fixed inset-0 z-0 overflow-hidden" />
  }

  return (
    <motion.div
      ref={containerRef}
      className="bg-background pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ y: parallaxY }}
    >
      <AuroraGradient mousePos={mousePos} />
      <GlassMesh reduced={isLowEnd} />
      <DigitalGrid mousePos={mousePos} />
      <NeuralNetwork mousePos={mousePos} reduced={isLowEnd} />
      <FloatingElements mousePos={mousePos} reduced={isLowEnd} />
      <Effects mousePos={mousePos} reduced={isLowEnd} />
    </motion.div>
  )
}
