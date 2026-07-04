'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'

interface FloatIconProps {
  icon: React.ReactNode
  x: number
  y: number
  size: number
  delay: number
  duration: number
  mouseX: number
  mouseY: number
}

function FloatIcon({ icon, x, y, size, delay, duration, mouseX, mouseY }: FloatIconProps) {
  const mx = mouseX > 0 ? (mouseX / window.innerWidth - 0.5) * 2 : 0
  const my = mouseY > 0 ? (mouseY / window.innerHeight - 0.5) * 2 : 0

  return (
    <motion.div
      className="absolute flex items-center justify-center rounded-2xl"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        background: 'rgba(255,255,255,0.025)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(255,255,255,0.04)',
        color: 'rgba(168,85,247,0.25)',
        transform: 'translate(-50%, -50%)',
      }}
      animate={{
        x: [
          `${Math.sin(0) * 15 + mx * 8}px`,
          `${Math.sin(1) * 15 + mx * 8}px`,
          `${Math.sin(2) * 15 + mx * 8}px`,
          `${Math.sin(3) * 15 + mx * 8}px`,
          `${Math.sin(0) * 15 + mx * 8}px`,
        ],
        y: [
          `${Math.cos(0) * 12 + my * 8}px`,
          `${Math.cos(1) * 12 + my * 8}px`,
          `${Math.cos(2) * 12 + my * 8}px`,
          `${Math.cos(3) * 12 + my * 8}px`,
          `${Math.cos(0) * 12 + my * 8}px`,
        ],
        rotate: [0, 4, -2, 2, 0],
        opacity: [0.12, 0.2, 0.12, 0.16, 0.12],
      }}
      transition={{
        duration,
        repeat: Infinity,
        delay,
        ease: 'easeInOut',
      }}
    >
      {icon}
    </motion.div>
  )
}

function DatabaseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  )
}

function CodeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  )
}

function CloudIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  )
}

function TerminalIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  )
}

function CpuIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
    </svg>
  )
}

function BracesIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" />
      <path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1" />
    </svg>
  )
}

function NodeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <circle cx="4" cy="6" r="2" />
      <circle cx="20" cy="6" r="2" />
      <circle cx="4" cy="18" r="2" />
      <circle cx="20" cy="18" r="2" />
      <line x1="6" y1="7.5" x2="10" y2="10.5" />
      <line x1="14" y1="10.5" x2="18" y2="7.5" />
      <line x1="6" y1="16.5" x2="10" y2="13.5" />
      <line x1="14" y1="13.5" x2="18" y2="16.5" />
      <line x1="4" y1="8" x2="4" y2="16" />
      <line x1="20" y1="8" x2="20" y2="16" />
    </svg>
  )
}

function CubeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    </svg>
  )
}

function ApiIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 3 21 3 21 8" />
      <line x1="4" y1="20" x2="21" y2="3" />
      <polyline points="21 16 21 21 16 21" />
      <line x1="15" y1="15" x2="21" y2="21" />
      <line x1="4" y1="4" x2="9" y2="9" />
    </svg>
  )
}

function JsonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="10" y2="13" />
      <line x1="14" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="10" y2="17" />
      <line x1="14" y1="17" x2="16" y2="17" />
      <polyline points="9 11 12 14 16 10" />
    </svg>
  )
}

function BrainIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2a4 4 0 0 0-4 4v1H6a3 3 0 0 0 0 6h.5" />
      <path d="M12 2a4 4 0 0 1 4 4v1h2a3 3 0 0 1 0 6h-.5" />
      <path d="M6 13a3 3 0 0 0 3 3h1v4a2 2 0 0 0 2 2v-8" />
      <path d="M18 13a3 3 0 0 1-3 3h-1v4a2 2 0 0 1-2 2v-8" />
    </svg>
  )
}

function ErLineIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="8" height="6" rx="1" />
      <rect x="14" y="13" width="8" height="6" rx="1" />
      <line x1="10" y1="8" x2="14" y2="16" />
      <circle cx="10" cy="8" r="1.5" fill="currentColor" opacity="0.3" />
      <circle cx="14" cy="16" r="1.5" fill="currentColor" opacity="0.3" />
    </svg>
  )
}

function FlowchartIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="7" y="2" width="10" height="6" rx="1" />
      <polygon points="12,12 16,17 8,17" />
      <rect x="7" y="20" width="10" height="2" rx="1" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="17" x2="12" y2="20" />
    </svg>
  )
}

function MicroserviceIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <circle cx="15" cy="9" r="2" />
      <circle cx="9" cy="15" r="2" />
      <circle cx="15" cy="15" r="2" />
      <line x1="11" y1="9" x2="13" y2="9" />
      <line x1="9" y1="11" x2="9" y2="13" />
      <line x1="15" y1="11" x2="15" y2="13" />
      <line x1="11" y1="15" x2="13" y2="15" />
    </svg>
  )
}

function ErNodeIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <circle cx="7" cy="8" r="1" fill="currentColor" opacity="0.5" />
      <text x="10" y="9" fontSize="3" fill="currentColor" opacity="0.5">
        PK
      </text>
      <circle cx="7" cy="14" r="1" fill="currentColor" opacity="0.3" />
      <text x="10" y="15" fontSize="3" fill="currentColor" opacity="0.3">
        FK
      </text>
    </svg>
  )
}

function DbTableIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="7" y1="9" x2="7" y2="20" />
      <line x1="7" y1="13" x2="18" y2="13" />
      <line x1="7" y1="16" x2="18" y2="16" />
      <text x="9" y="8" fontSize="3" fill="currentColor" opacity="0.5">
        users
      </text>
    </svg>
  )
}

function ApiCardIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <line x1="2" y1="8" x2="22" y2="8" />
      <circle cx="5.5" cy="6" r="0.8" fill="currentColor" opacity="0.5" />
      <circle cx="8" cy="6" r="0.8" fill="currentColor" opacity="0.5" />
      <circle cx="10.5" cy="6" r="0.8" fill="currentColor" opacity="0.5" />
      <text x="4" y="13" fontSize="2.8" fill="currentColor" opacity="0.4">
        GET /api/users
      </text>
      <text x="4" y="16.5" fontSize="2.5" fill="currentColor" opacity="0.25">
        Status: 200 OK
      </text>
    </svg>
  )
}

function JsonSnippetIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="20" height="18" rx="2" />
      <text x="4" y="9" fontSize="2.8" fill="currentColor" opacity="0.4">
        {'{'}
      </text>
      <text x="5.5" y="12" fontSize="2.5" fill="currentColor" opacity="0.3">
        {'name: user'}
      </text>
      <text x="5.5" y="15" fontSize="2.5" fill="currentColor" opacity="0.3">
        {'id: 1,'}
      </text>
      <text x="5.5" y="18" fontSize="2.5" fill="currentColor" opacity="0.3">
        {'role: admin'}
      </text>
      <text x="4" y="20" fontSize="2.8" fill="currentColor" opacity="0.4">
        {'}'}
      </text>
    </svg>
  )
}

function UmlConnectorIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="8" height="5" rx="1" />
      <rect x="14" y="2" width="8" height="5" rx="1" />
      <rect x="2" y="17" width="8" height="5" rx="1" />
      <rect x="14" y="17" width="8" height="5" rx="1" />
      <path d="M6 7 L6 10 L10 12 L6 14 L6 17" />
      <path d="M18 7 L18 10 L14 12 L18 14 L18 17" />
      <line x1="10" y1="12" x2="14" y2="12" strokeDasharray="2 2" />
    </svg>
  )
}

const elements = [
  { icon: <DatabaseIcon />, size: 40 },
  { icon: <ApiIcon />, size: 42 },
  { icon: <JsonIcon />, size: 42 },
  { icon: <BrainIcon />, size: 44 },
  { icon: <ErLineIcon />, size: 46 },
  { icon: <FlowchartIcon />, size: 40 },
  { icon: <MicroserviceIcon />, size: 42 },
  { icon: <ErNodeIcon />, size: 48 },
  { icon: <DbTableIcon />, size: 44 },
  { icon: <ApiCardIcon />, size: 46 },
  { icon: <JsonSnippetIcon />, size: 48 },
  { icon: <UmlConnectorIcon />, size: 48 },
  { icon: <CodeIcon />, size: 36 },
  { icon: <CloudIcon />, size: 44 },
  { icon: <TerminalIcon />, size: 36 },
  { icon: <CpuIcon />, size: 40 },
  { icon: <BracesIcon />, size: 36 },
  { icon: <NodeIcon />, size: 38 },
  { icon: <CubeIcon />, size: 38 },
]

export function FloatingElements({
  mousePos,
  reduced = false,
}: {
  mousePos: { x: number; y: number }
  reduced?: boolean
}) {
  const positions = useMemo(() => {
    const count = reduced ? 4 : 19
    return elements.slice(0, count).map((el, i) => {
      const angle = (i / count) * Math.PI * 2
      const radius = 22 + ((i * 2.3) % 18)
      return {
        ...el,
        x: 50 + Math.cos(angle) * radius,
        y: 50 + Math.sin(angle) * radius,
        delay: ((i * 0.7) % 8) * -1,
        duration: 18 + ((i * 1.1) % 12),
      }
    })
  }, [reduced])

  return (
    <div className="absolute inset-0">
      {positions.map((el, i) => (
        <FloatIcon
          key={i}
          icon={el.icon}
          x={el.x}
          y={el.y}
          size={el.size}
          delay={el.delay}
          duration={el.duration}
          mouseX={mousePos.x}
          mouseY={mousePos.y}
        />
      ))}
    </div>
  )
}
