'use client'

import Link from 'next/link'
import { siteConfig } from '@/lib/site-config'

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Templates', href: '#templates' },
  { label: 'Documentation', href: '#docs' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#footer' },
]

const legalLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Documentation', href: '#docs' },
]

export function Footer() {
  return (
    <footer className="border-border/50 bg-background/50 relative z-10 border-t backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-16">
            {/* Logo + description */}
            <div>
              <Link href="/" className="group mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 shadow-lg shadow-purple-500/20 transition-shadow duration-300 group-hover:shadow-purple-500/30">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <span className="text-xl font-bold tracking-tight">
                  ReqPilot<span className="text-primary">AI</span>
                </span>
              </Link>
              <p className="text-muted-foreground/70 max-w-xs text-sm leading-relaxed">
                The AI-powered requirements platform for modern engineering teams.
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="mb-5 text-sm font-semibold tracking-tight">Navigation</h4>
              <ul className="space-y-3.5">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        if (link.href.startsWith('#')) {
                          e.preventDefault()
                          const el = document.getElementById(link.href.slice(1))
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }
                      }}
                      className="text-muted-foreground/70 hover:text-foreground inline-block text-sm transition-all duration-200 hover:translate-x-0.5"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Connect */}
            <div id="footer">
              <h4 className="mb-5 text-sm font-semibold tracking-tight">Connect</h4>
              <ul className="space-y-3.5">
                <li>
                  <a
                    href={siteConfig.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground/70 hover:text-foreground inline-flex items-center gap-2 text-sm transition-all duration-200 hover:translate-x-0.5"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                    </svg>
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://discord.gg/reqpilot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground/70 hover:text-foreground inline-flex items-center gap-2 text-sm transition-all duration-200 hover:translate-x-0.5"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                      <path d="M23.37 4.49a9.86 9.86 0 01-2.83.78 4.94 4.94 0 002.16-2.73 9.86 9.86 0 01-3.12 1.19 4.92 4.92 0 00-8.38 4.48A13.96 13.96 0 011.64 3.16a4.92 4.92 0 001.52 6.56 4.88 4.88 0 01-2.23-.62v.06a4.92 4.92 0 003.94 4.82 4.93 4.93 0 01-2.22.08 4.92 4.92 0 004.6 3.42A9.87 9.87 0 010 19.29a13.94 13.94 0 007.55 2.21c9.05 0 14-7.5 14-14 0-.21 0-.42-.02-.63a10 10 0 002.46-2.55l-.03-.03z" />
                    </svg>
                    Discord
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@reqpilot.ai"
                    className="text-muted-foreground/70 hover:text-foreground inline-flex items-center gap-2 text-sm transition-all duration-200 hover:translate-x-0.5"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                    Contact
                  </a>
                </li>
                <li className="border-border/30 border-t pt-3">
                  <span className="flex items-center gap-3">
                    {legalLinks.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        onClick={(e) => {
                          if (l.href.startsWith('#')) {
                            e.preventDefault()
                            const el = document.getElementById(l.href.slice(1))
                            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                          }
                        }}
                        className="text-muted-foreground/50 hover:text-foreground text-xs transition-colors"
                      >
                        {l.label}
                      </a>
                    ))}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-border/50 border-t py-8 text-center">
          <p className="text-muted-foreground/50 text-xs">
            &copy; {new Date().getFullYear()} ReqPilot AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
