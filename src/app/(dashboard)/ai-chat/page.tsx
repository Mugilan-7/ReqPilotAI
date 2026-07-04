'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChatSidebar } from '@/features/ai-chat/components/ChatSidebar'
import { ChatMessage } from '@/features/ai-chat/components/ChatMessage'
import { ChatInput } from '@/features/ai-chat/components/ChatInput'
import { TypingIndicator } from '@/features/ai-chat/components/TypingIndicator'
import { SuggestedReplies } from '@/features/ai-chat/components/SuggestedReplies'
import { WelcomeScreen } from '@/features/ai-chat/components/WelcomeScreen'
import { Menu, X, Loader2 } from 'lucide-react'

interface Chat {
  id: string
  title: string
  createdAt: string
  messages: { content: string; role: string }[]
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export default function AIChatPage() {
  const [chats, setChats] = useState<Chat[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/chats')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setChats(data.data)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, sending])

  const loadChat = async (id: string) => {
    setActiveChatId(id)
    setMessages([])
    setSuggestedQuestions([])
    const res = await fetch(`/api/chats/${id}`)
    const data = await res.json()
    if (data.success) {
      setMessages(data.data.messages)
    }
    setSidebarOpen(false)
  }

  const createChat = async (initialMessage?: string) => {
    const body: Record<string, string> = { title: 'New Chat' }
    if (initialMessage) body.message = initialMessage
    const res = await fetch('/api/chats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (data.success) {
      setChats((prev) => [{ ...data.data, messages: [] }, ...prev])
      if (initialMessage) {
        setActiveChatId(data.data.id)
        setMessages([
          {
            id: 'temp-user',
            role: 'user',
            content: initialMessage,
            createdAt: new Date().toISOString(),
          },
        ])
        await sendMessage(data.data.id, initialMessage)
      } else {
        setActiveChatId(data.data.id)
        setMessages([])
      }
    }
    return data.data?.id
  }

  const deleteChat = async (id: string) => {
    await fetch(`/api/chats/${id}`, { method: 'DELETE' })
    setChats((prev) => prev.filter((c) => c.id !== id))
    if (activeChatId === id) {
      setActiveChatId(null)
      setMessages([])
      setSuggestedQuestions([])
    }
  }

  const sendMessage = async (chatId: string, content: string) => {
    setSending(true)
    setSuggestedQuestions([])

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])

    try {
      const res = await fetch(`/api/chats/${chatId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      if (data.success) {
        setMessages((prev) => [...prev, data.data.assistantMessage])
        setSuggestedQuestions(data.data.suggestedQuestions || [])

        setChats((prev) =>
          prev.map((c) =>
            c.id === chatId
              ? { ...c, title: data.data.assistantMessage.content ? c.title : c.title }
              : c,
          ),
        )

        setChats((prev) =>
          prev
            .map((c) => (c.id === chatId ? { ...c, messages: [{ content, role: 'user' }] } : c))
            .sort((a, b) => (b.id === chatId ? 1 : a.id === chatId ? -1 : 0)),
        )
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.',
          createdAt: new Date().toISOString(),
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const handleSend = async (content: string) => {
    if (activeChatId) {
      await sendMessage(activeChatId, content)
    } else {
      const newId = await createChat(content)
      if (newId) {
        setActiveChatId(newId)
      }
    }
  }

  const handleStarter = (text: string) => {
    handleSend(text)
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
  }

  return (
    <div className="bg-background flex h-[calc(100vh-65px)]">
      <div className="border-border/50 bg-card/50 hidden w-[300px] shrink-0 flex-col border-r md:flex">
        <ChatSidebar
          chats={chats}
          activeId={activeChatId}
          onSelect={loadChat}
          onNew={() => createChat()}
          onDelete={deleteChat}
        />
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="border-border/50 bg-background/80 flex h-14 items-center gap-3 border-b px-4 backdrop-blur-sm md:hidden">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-muted-foreground hover:text-foreground hover:bg-accent flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <span className="truncate text-sm font-semibold">
            {activeChatId
              ? chats.find((c) => c.id === activeChatId)?.title || 'AI Business Analyst'
              : 'AI Business Analyst'}
          </span>
        </div>

        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="bg-card border-border/50 absolute inset-0 z-20 w-[280px] border-r shadow-2xl md:hidden"
            >
              <ChatSidebar
                chats={chats}
                activeId={activeChatId}
                onSelect={loadChat}
                onNew={() => createChat()}
                onDelete={deleteChat}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {!activeChatId && messages.length === 0 ? (
          <div className="flex-1 overflow-y-auto">
            <WelcomeScreen onSelectStarter={handleStarter} />
          </div>
        ) : (
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6">
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((msg, i) => (
                <ChatMessage key={msg.id} role={msg.role} content={msg.content} index={i} />
              ))}

              {sending && (
                <div className="mx-auto max-w-3xl">
                  <TypingIndicator />
                </div>
              )}

              {!sending && suggestedQuestions.length > 0 && (
                <div className="mx-auto max-w-3xl pt-2">
                  <SuggestedReplies
                    questions={suggestedQuestions}
                    onSelect={handleSend}
                    disabled={sending}
                  />
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        <div className="border-border/50 bg-background/70 border-t p-4 backdrop-blur-sm sm:p-6">
          <div className="mx-auto max-w-3xl">
            <ChatInput onSend={handleSend} disabled={sending} />
          </div>
        </div>
      </div>
    </div>
  )
}
