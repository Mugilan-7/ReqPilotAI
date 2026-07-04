'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { FileText, Layers, Zap, Globe, Database, Shield, Plus } from 'lucide-react'
import type { ReactNode } from 'react'

interface Template {
  id: string
  name: string
  description: string | null
  icon: string | null
  category: string | null
  defaultStatus: string
  defaultPriority: string
  _count: { projects: number }
}

interface TemplateGalleryProps {
  templates: Template[]
  onSelect: (template: Template) => void
  selectedId?: string
}

const iconMap: Record<string, ReactNode> = {
  FileText: <FileText className="h-5 w-5" />,
  Layers: <Layers className="h-5 w-5" />,
  Zap: <Zap className="h-5 w-5" />,
  Globe: <Globe className="h-5 w-5" />,
  Database: <Database className="h-5 w-5" />,
  Shield: <Shield className="h-5 w-5" />,
}

const defaultIcons = [FileText, Layers, Zap, Globe, Database, Shield]

export function TemplateGallery({ templates, onSelect, selectedId }: TemplateGalleryProps) {
  if (templates.length === 0) return null

  return (
    <div>
      <h3 className="text-muted-foreground mb-3 text-sm font-medium">Start from a template</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() =>
            onSelect({
              id: '',
              name: 'Blank Project',
              description: null,
              icon: null,
              category: null,
              defaultStatus: 'ACTIVE',
              defaultPriority: 'MEDIUM',
              _count: { projects: 0 },
            })
          }
          className={cn(
            'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 transition-all',
            selectedId === ''
              ? 'border-primary bg-primary/5'
              : 'border-border/50 hover:border-border hover:bg-accent/30',
          )}
        >
          <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-lg">
            <Plus className="text-muted-foreground h-5 w-5" />
          </div>
          <span className="text-muted-foreground text-xs font-medium">Blank</span>
        </motion.button>

        {templates.map((template, i) => {
          const DefaultIcon = defaultIcons[i % defaultIcons.length]
          const isSelected = selectedId === template.id

          return (
            <motion.button
              key={template.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(template)}
              className={cn(
                'flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 text-left transition-all',
                isSelected
                  ? 'border-primary bg-primary/5'
                  : 'border-border/50 hover:border-border hover:bg-accent/30',
              )}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                {template.icon && iconMap[template.icon] ? (
                  iconMap[template.icon]
                ) : (
                  <DefaultIcon className="h-5 w-5 text-purple-500" />
                )}
              </div>
              <div className="text-center">
                <span className="block text-xs font-medium">{template.name}</span>
                {template._count.projects > 0 && (
                  <span className="text-muted-foreground/60 text-[10px]">
                    {template._count.projects} used
                  </span>
                )}
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
