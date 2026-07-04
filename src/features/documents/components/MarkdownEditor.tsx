'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Eye, Edit3, Loader2, Check, Copy, CheckCheck } from 'lucide-react'

interface MarkdownEditorProps {
  content: string
  title: string
  onSave: (content: string) => Promise<void>
}

export function MarkdownEditor({ content, title, onSave }: MarkdownEditorProps) {
  const [editContent, setEditContent] = useState(content)
  const [isEditing, setIsEditing] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isEditing])

  const handleChange = useCallback(
    (value: string) => {
      setEditContent(value)
      setSaveStatus('idle')
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(async () => {
        setSaveStatus('saving')
        try {
          await onSave(value)
          setSaveStatus('saved')
        } catch {
          setSaveStatus('error')
        }
      }, 2000)
    },
    [onSave],
  )

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedIndex(id)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-border/50 bg-card/50 flex h-14 shrink-0 items-center justify-between border-b px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <h2 className="max-w-[300px] truncate text-sm font-semibold lg:max-w-[500px]">{title}</h2>
          {saveStatus === 'saving' && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-muted-foreground flex items-center gap-1 text-[10px]"
            >
              <Loader2 className="h-3 w-3 animate-spin" />
              Saving...
            </motion.span>
          )}
          {saveStatus === 'saved' && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1 text-[10px] text-emerald-500"
            >
              <Check className="h-3 w-3" />
              Saved
            </motion.span>
          )}
          {saveStatus === 'error' && (
            <span className="text-destructive text-[10px]">Save failed</span>
          )}
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="border-border/50 hover:bg-accent flex h-9 items-center gap-2 rounded-xl border px-4 text-xs font-medium transition-all"
        >
          {isEditing ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              Preview
            </>
          ) : (
            <>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </>
          )}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={editContent}
            onChange={(e) => handleChange(e.target.value)}
            className="text-foreground placeholder:text-muted-foreground/40 h-full min-h-[400px] w-full resize-none bg-transparent p-4 font-mono text-sm leading-relaxed outline-none focus:outline-none lg:p-6"
            placeholder="Start writing in Markdown..."
            spellCheck={false}
          />
        ) : (
          <div className="max-w-none p-4 lg:p-6">
            <div className="prose prose-sm dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-primary prose-code:before:content-none prose-code:after:content-none prose-pre:relative prose-pre:bg-muted/80 prose-pre:border prose-pre:border-border/50 max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '')
                    const isInline = !match
                    if (isInline) {
                      return (
                        <code
                          className="bg-muted rounded-md px-1.5 py-0.5 font-mono text-xs"
                          {...props}
                        >
                          {children}
                        </code>
                      )
                    }
                    const lang = match[1]
                    const codeId = crypto.randomUUID()
                    return (
                      <div className="group border-border/50 relative my-4 overflow-hidden rounded-xl border">
                        <div className="bg-muted/50 border-border/50 flex items-center justify-between border-b px-4 py-2">
                          <span className="text-muted-foreground text-[10px] font-medium tracking-wider uppercase">
                            {lang || 'code'}
                          </span>
                          <button
                            onClick={() => copyToClipboard(String(children), codeId)}
                            className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-[10px] opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            {copiedIndex === codeId ? (
                              <>
                                <CheckCheck className="h-3 w-3" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="!my-0 overflow-x-auto !rounded-none !border-0 !bg-transparent p-4 text-sm leading-relaxed">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      </div>
                    )
                  },
                  table({ children }) {
                    return (
                      <div className="border-border/50 my-4 overflow-x-auto rounded-xl border">
                        <table className="w-full text-sm">{children}</table>
                      </div>
                    )
                  },
                  th({ children }) {
                    return (
                      <th className="bg-muted/30 border-border/50 border-b px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase">
                        {children}
                      </th>
                    )
                  },
                  td({ children }) {
                    return (
                      <td className="border-border/50 text-muted-foreground border-b px-4 py-3">
                        {children}
                      </td>
                    )
                  },
                  blockquote({ children }) {
                    return (
                      <blockquote className="border-primary/30 bg-primary/5 text-muted-foreground my-4 rounded-r-lg border-l-4 py-2 pl-4 italic">
                        {children}
                      </blockquote>
                    )
                  },
                }}
              >
                {editContent}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
