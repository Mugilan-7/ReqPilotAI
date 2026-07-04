'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as Tabs from '@radix-ui/react-tabs'
import { DiagramViewer } from '@/features/diagrams/components/DiagramViewer'
import { DIAGRAMS } from '@/features/diagrams/data/mermaid-code'
import { cn } from '@/lib/utils'

export default function DiagramsPage() {
  const [activeTab, setActiveTab] = useState(DIAGRAMS[0].id)

  const activeDiagram = DIAGRAMS.find((d) => d.id === activeTab)

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">System Diagrams</h1>
        <p className="text-muted-foreground/70 mt-1.5 max-w-xl text-sm">
          UML and architecture diagrams for the ReqPilot AI platform. Export as PNG, SVG, or PDF.
        </p>
      </motion.div>

      <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <Tabs.List className="bg-muted/50 border-border/50 flex gap-1.5 overflow-x-auto rounded-2xl border p-1.5">
          {DIAGRAMS.map((diagram) => (
            <Tabs.Trigger
              key={diagram.id}
              value={diagram.id}
              className={cn(
                'relative rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                'data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground hover:text-foreground',
              )}
            >
              {activeTab === diagram.id && (
                <motion.div
                  layoutId="diagram-tab"
                  className="bg-card border-border/50 absolute inset-0 rounded-xl border shadow-sm"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">{diagram.label}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeDiagram && (
              <div className="space-y-4">
                <p className="text-muted-foreground/70 max-w-3xl text-sm leading-relaxed">
                  {activeDiagram.description}
                </p>
                <DiagramViewer
                  key={activeDiagram.id}
                  code={activeDiagram.code}
                  title={activeDiagram.label}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </Tabs.Root>
    </div>
  )
}
