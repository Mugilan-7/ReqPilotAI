'use client'

import { motion } from 'framer-motion'

export function DigitalGrid({ mousePos }: { mousePos: { x: number; y: number } }) {
  const mx = mousePos.x > 0 ? (mousePos.x / window.innerWidth - 0.5) * 2 : 0
  const my = mousePos.y > 0 ? (mousePos.y / window.innerHeight - 0.5) * 2 : 0

  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(168,85,247,0.03) 1px, transparent 1px),
            linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          perspective: '500px',
          transformStyle: 'preserve-3d',
          transform: 'rotateX(60deg) scaleY(2)',
          transformOrigin: 'center top',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
        }}
        animate={{
          x: [0, -30, 0],
          backgroundPosition: [
            `${mx * 10}px ${my * 10}px`,
            `${mx * 10 - 30}px ${my * 10}px`,
            `${mx * 10}px ${my * 10}px`,
          ],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 1px 1px, rgba(168,85,247,0.04) 1px, transparent 0)
          `,
          backgroundSize: '40px 40px',
        }}
        animate={{
          opacity: [0.3, 0.5, 0.3],
          backgroundPosition: [
            `${mx * -5}px ${my * -5}px`,
            `${mx * -5 + 20}px ${my * -5 + 20}px`,
            `${mx * -5}px ${my * -5}px`,
          ],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  )
}
