import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
  preload: true,
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
  preload: true,
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0f' },
  ],
}

export const metadata: Metadata = {
  title: {
    default: 'ReqPilot AI — Intelligent Requirements Management',
    template: '%s | ReqPilot AI',
  },
  description:
    'Ship better products with AI-powered requirements management. Generate comprehensive specs in seconds, not weeks.',
  keywords: ['requirements', 'management', 'AI', 'project', 'SaaS'],
  authors: [{ name: 'ReqPilot AI' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ReqPilot AI',
    title: 'ReqPilot AI — Intelligent Requirements Management',
    description: 'Ship better products with AI-powered requirements management.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReqPilot AI — Intelligent Requirements Management',
    description: 'Ship better products with AI-powered requirements management.',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="bg-background selection:bg-primary/25 min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
