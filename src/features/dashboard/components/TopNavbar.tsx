'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Bell, Moon, Sun, LogOut, User, Settings, X, Loader2 } from 'lucide-react'

interface SearchResult {
  label: string
  type: string
  id: string
  sublabel?: string
}

export function TopNavbar() {
  const { user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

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

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setSearchResults([])
      setSearchLoading(false)
      return
    }
    setSearchLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const json = await res.json()
      if (json.success) {
        setSearchResults(json.data)
      }
    } catch {
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }, [])

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => doSearch(searchQuery), 200)
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current)
    }
  }, [searchQuery, doSearch])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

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
                  {searchLoading && (
                    <Loader2 className="text-muted-foreground h-3.5 w-3.5 animate-spin" />
                  )}
                  <button
                    onClick={() => setSearchOpen(false)}
                    className="hover:bg-accent text-muted-foreground rounded-md p-1 transition-colors"
                    aria-label="Close search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto py-2">
                  {searchLoading && searchQuery.trim() ? (
                    <div className="text-muted-foreground/60 px-4 py-8 text-center text-sm">
                      Searching...
                    </div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((result, i) => (
                      <button
                        key={`${result.type}-${result.id}-${i}`}
                        onClick={() => {
                          setSearchOpen(false)
                          router.push(
                            result.type === 'Project'
                              ? `/projects/${result.id}`
                              : result.type === 'Requirement'
                                ? `/projects/${result.id}`
                                : result.type === 'Document'
                                  ? `/documents/${result.id}`
                                  : result.type === 'Meeting'
                                    ? `/meetings/${result.id}`
                                    : '#',
                          )
                        }}
                        className="hover:bg-accent/50 flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors"
                      >
                        <span className="text-muted-foreground/50 w-20 shrink-0 text-[10px] font-medium tracking-wider uppercase">
                          {result.type}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-foreground">{result.label}</span>
                          {result.sublabel && (
                            <span className="text-muted-foreground/50 ml-2 text-xs">
                              {result.sublabel}
                            </span>
                          )}
                        </div>
                      </button>
                    ))
                  ) : searchQuery.trim() ? (
                    <div className="text-muted-foreground/60 px-4 py-8 text-center text-sm">
                      No results found
                    </div>
                  ) : (
                    <div className="text-muted-foreground/60 px-4 py-8 text-center text-sm">
                      Start typing to search...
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
                  </div>
                  <div className="text-muted-foreground/60 flex h-24 items-center justify-center text-xs">
                    No new notifications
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
