'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const words = [
  'Generate Software Requirements',
  'Generate SRS Documents',
  'Generate User Stories',
  'Generate REST APIs',
  'Generate ER Diagrams',
  'Generate UML Diagrams',
  'Generate SQL Schemas',
  'Generate Sprint Planning',
  'Generate Test Cases',
  'Generate Deployment Checklist',
]

export function TypingAnimation() {
  const [wordIndex, setWordIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = words[wordIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && charIndex < current.length) {
      timeout = setTimeout(() => setCharIndex((c) => c + 1), 45 + Math.random() * 30)
    } else if (!deleting && charIndex === current.length) {
      timeout = setTimeout(() => setDeleting(true), 2000)
    } else if (deleting && charIndex > 0) {
      timeout = setTimeout(() => setCharIndex((c) => c - 1), 25 + Math.random() * 15)
    } else if (deleting && charIndex === 0) {
      timeout = setTimeout(() => {
        setDeleting(false)
        setWordIndex((i) => (i + 1) % words.length)
      }, 200)
    }

    return () => clearTimeout(timeout)
  }, [charIndex, deleting, wordIndex])

  return (
    <span>
      {words[wordIndex].substring(0, charIndex)}
      <motion.span
        className="ml-0.5 inline-block font-light text-purple-400"
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
      >
        |
      </motion.span>
    </span>
  )
}
