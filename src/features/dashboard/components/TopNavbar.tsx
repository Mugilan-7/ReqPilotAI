'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
  Search,
  Bell,
  Moon,
  Sun,
  LogOut,
  User,
  Settings,
  CheckCheck,
  FileText,
  Users,
  FolderKanban,
  X,
} from 'lucide-react'

const notifications = [
  {
    id: '1',
    title: 'Project approved',
    description: 'SmartSync AI has been approved',
    time: '2 min ago',
    icon: CheckCheck,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    id: '2',
    title: 'New requirement added',
    description: '3 new requirements in DataPipeline',
    time: '1 hour ago',
    icon: FileText,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    id: '3',
    title: 'Team member joined',
    description: 'Sarah Chen joined your project',
    time: '3 hours ago',
    icon: Users,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
  {
    id: '4',
    title: 'Project completed',
    description: 'WebApp Redesign marked complete',
    time: '1 day ago',
    icon: FolderKanban,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
]

const searchResults = [
  { label: 'SmartSync AI', type: 'Project' },
  { label: 'DataPipeline v2', type: 'Project' },
  { label: 'User authentication flow', type: 'Requirement' },
  { label: 'API rate limiting', type: 'Requirement' },
  { label: 'Design system audit', type: 'Task' },
]

export function TopNavbar() {
  const { user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setNotifOpen(false)
        setProfileOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeydown)
    return () => document.removeEventListener('keydown', handleKeydown)
  }, [])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  const filteredResults = searchQuery
    ? searchResults.filter(
        (r) =>
          r.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.type.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : searchResults

  return (
    <header className="border-border/50 bg-background/70 sticky top-0 z-30 h-[65px] border-b backdrop-blur-xl">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        <div ref={searchRef} className="relative max-w-md flex-1">
          <button
            onClick={() => setSearchOpen(true)}
            className="border-input bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:border-border/80 group flex h-10 w-full items-center gap-2.5 rounded-xl border px-4 text-sm transition-all duration-200"
            aria-label="Open search"
          >
            <Search className="text-muted-foreground/60 group-hover:text-muted-foreground h-4 w-4 shrink-0 transition-colors" />
            <span className="flex-1 text-left">Search projects, requirements...</span>
            <kbd className="border-border/50 text-muted-foreground/50 hidden items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] sm:inline-flex">
              <span>⌘</span>K
            </kbd>
          </button>

          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="border-border/50 bg-card absolute top-full right-0 left-0 mt-2 overflow-hidden rounded-2xl border shadow-2xl shadow-black/5"
              >
                <div className="border-border/50 flex h-12 items-center gap-2.5 border-b px-4">
                  <Search className="text-muted-foreground h-4 w-4 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="placeholder:text-muted-foreground/40 flex-1 bg-transparent text-sm outline-none"
                  />
                  <button
                    onClick={() => setSearchOpen(false)}
                    className="hover:bg-accent text-muted-foreground rounded-md p-1 transition-colors"
                    aria-label="Close search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto py-2">
                  {filteredResults.map((result, i) => (
                    <button
                      key={i}
                      className="hover:bg-accent/50 flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors"
                    >
                      <span className="text-muted-foreground/50 w-20 shrink-0 text-[10px] font-medium tracking-wider uppercase">
                        {result.type}
                      </span>
                      <span className="text-foreground">{result.label}</span>
                    </button>
                  ))}
                  {filteredResults.length === 0 && (
                    <div className="text-muted-foreground/60 px-4 py-8 text-center text-sm">
                      No results found
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground hover:text-foreground hover:bg-accent relative flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <Sun className="h-4 w-4 scale-100 rotate-0 transition-all duration-300 dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute h-4 w-4 scale-0 rotate-90 transition-all duration-300 dark:scale-100 dark:rotate-0" />
          </button>

          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="text-muted-foreground hover:text-foreground hover:bg-accent relative flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200"
              aria-label="Toggle notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="bg-destructive ring-background absolute top-2 right-2 h-2 w-2 rounded-full ring-2" />
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="border-border/50 bg-card absolute top-full right-0 mt-2 w-[380px] overflow-hidden rounded-2xl border shadow-2xl shadow-black/5"
                >
                  <div className="border-border/50 flex items-center justify-between border-b px-5 py-3.5">
                    <span className="text-sm font-semibold tracking-tight">Notifications</span>
                    <button className="text-muted-foreground hover:text-foreground text-xs font-medium transition-colors">
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-border/30 max-h-[360px] divide-y overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        className="hover:bg-accent/30 group flex w-full items-start gap-3.5 px-5 py-3.5 text-left transition-colors"
                      >
                        <div
                          className={cn(
                            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                            n.bg,
                          )}
                        >
                          <n.icon className={cn('h-4 w-4', n.color)} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-foreground text-sm font-medium">{n.title}</p>
                          <p className="text-muted-foreground/70 mt-0.5 text-xs">{n.description}</p>
                        </div>
                        <span className="text-muted-foreground/50 mt-0.5 text-[10px] whitespace-nowrap">
                          {n.time}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div ref={profileRef} className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="hover:bg-accent/50 flex items-center gap-2 rounded-xl py-1.5 pr-2.5 pl-3 transition-all duration-200"
              aria-label="Profile menu"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-xs font-bold text-white shadow-md">
                {(user?.name || user?.email || '?')[0].toUpperCase()}
              </div>
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="border-border/50 bg-card absolute top-full right-0 mt-2 w-[220px] overflow-hidden rounded-2xl border shadow-2xl shadow-black/5"
                >
                  <div className="border-border/50 border-b px-5 py-3.5">
                    <p className="truncate text-sm font-medium">{user?.name || 'User'}</p>
                    <p className="text-muted-foreground/70 mt-0.5 truncate text-xs">
                      {user?.email}
                    </p>
                  </div>
                  <div className="py-1.5">
                    <button
                      onClick={() => {
                        router.push('/profile')
                        setProfileOpen(false)
                      }}
                      className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex w-full items-center gap-2.5 px-5 py-2.5 text-sm transition-colors"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </button>
                    <button
                      onClick={() => {
                        router.push('/settings')
                        setProfileOpen(false)
                      }}
                      className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex w-full items-center gap-2.5 px-5 py-2.5 text-sm transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </button>
                  </div>
                  <div className="border-border/50 border-t py-1.5">
                    <button
                      onClick={handleLogout}
                      className="text-destructive hover:bg-destructive/10 flex w-full items-center gap-2.5 px-5 py-2.5 text-sm transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
