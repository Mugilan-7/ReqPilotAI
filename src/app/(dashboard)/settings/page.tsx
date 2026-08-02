'use client'

import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { useTheme } from '@/hooks/use-theme'
import { Moon, Sun, Bell, Shield, Globe } from 'lucide-react'

export default function SettingsPage() {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()

  const handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
        <p className="text-muted-foreground/70 mt-1.5 text-sm">Manage your account preferences</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="border-border/50 bg-card rounded-2xl border"
      >
        <div className="border-border/50 flex items-center gap-3 border-b px-6 py-4">
          <Shield className="h-5 w-5 text-purple-400" />
          <h2 className="text-sm font-semibold">Profile</h2>
        </div>
        <div className="space-y-4 p-6">
          <div>
            <label className="text-muted-foreground mb-1.5 block text-xs font-medium">Name</label>
            <p className="text-sm font-medium">{user?.name || 'Not set'}</p>
          </div>
          <div>
            <label className="text-muted-foreground mb-1.5 block text-xs font-medium">Email</label>
            <p className="text-sm font-medium">{user?.email || 'Not set'}</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="border-border/50 bg-card rounded-2xl border"
      >
        <div className="border-border/50 flex items-center gap-3 border-b px-6 py-4">
          <Globe className="h-5 w-5 text-purple-400" />
          <h2 className="text-sm font-semibold">Appearance</h2>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {theme === 'dark' ? 'Dark mode is active' : 'Light mode is active'}
              </p>
            </div>
            <button
              onClick={handleThemeToggle}
              className="border-border/50 hover:bg-accent flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
            >
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="border-border/50 bg-card rounded-2xl border"
      >
        <div className="border-border/50 flex items-center gap-3 border-b px-6 py-4">
          <Bell className="h-5 w-5 text-purple-400" />
          <h2 className="text-sm font-semibold">Notifications</h2>
        </div>
        <div className="p-6">
          <p className="text-muted-foreground text-sm">Notification preferences coming soon.</p>
        </div>
      </motion.div>
    </div>
  )
}
