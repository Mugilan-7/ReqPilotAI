'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { Check, Copy, User, Sparkles } from 'lucide-react'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string
  index: number
}

export function ChatMessage({ role, content, index }: ChatMessageProps) {
  const isUser = role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3, ease: 'easeOut' }}
      className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}
    >
      {!isUser && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-500">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
      )}

      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3',
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-md'
            : 'bg-card border-border/50 rounded-bl-md border',
        )}
      >
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        ) : (
          <MarkdownContent content={content} />
        )}
      </div>

      {isUser && (
        <div className="bg-muted mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
          <User className="text-muted-foreground h-4 w-4" />
        </div>
      )}
    </motion.div>
  )
}

function MarkdownContent({ content }: { content: string }) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '')
            const isInline = !match
            const codeStr = String(children).replace(/\n$/, '')
            const id = Math.random().toString(36).slice(2)

            if (isInline) {
              return (
                <code
                  className="bg-muted text-foreground rounded-md px-1.5 py-0.5 font-mono text-sm"
                  {...props}
                >
                  {children}
                </code>
              )
            }

            return (
              <div className="group border-border/50 relative my-3 overflow-hidden rounded-xl border">
                <div className="bg-muted/50 border-border/50 flex items-center justify-between border-b px-4 py-2">
                  <span className="text-muted-foreground font-mono text-xs">{match[1]}</span>
                  <button
                    onClick={() => copyCode(codeStr, id)}
                    className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-xs transition-colors"
                  >
                    {copiedId === id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 text-sm">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            )
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-primary/30 text-muted-foreground bg-muted/30 my-3 rounded-r-lg border-l-2 py-1 pl-4 italic">
                {children}
              </blockquote>
            )
          },
          table({ children }) {
            return (
              <div className="my-3 overflow-x-auto">
                <table className="min-w-full border-collapse text-sm">{children}</table>
              </div>
            )
          },
          th({ children }) {
            return (
              <th className="border-border/50 bg-muted/50 border px-3 py-2 text-left font-medium">
                {children}
              </th>
            )
          },
          td({ children }) {
            return <td className="border-border/50 border px-3 py-2">{children}</td>
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
