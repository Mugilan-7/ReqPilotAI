'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { toPng, toSvg } from 'html-to-image'
import { jsPDF } from 'jspdf'
import {
  Image as ImageIcon,
  FileCode,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  Code2,
} from 'lucide-react'

interface DiagramViewerProps {
  code: string
  title: string
}

const FRIENDLY_ERROR = 'Unable to generate a valid diagram. Retry.'

export function DiagramViewer({ code, title }: DiagramViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [rendering, setRendering] = useState(true)
  const [error, setError] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [viewSource, setViewSource] = useState(false)
  const [exporting, setExporting] = useState<'png' | 'svg' | 'pdf' | null>(null)
  const renderIdRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    const id = `mermaid-${++renderIdRef.current}`

    const doRender = async () => {
      if (!containerRef.current || cancelled) return
      const mermaid = (await import('mermaid')).default
      mermaid.initialize({
        startOnLoad: false,
        theme: 'base',
        themeVariables: {
          primaryColor: '#7c3aed',
          primaryBorderColor: '#6d28d9',
          primaryTextColor: '#e2e8f0',
          lineColor: '#64748b',
          secondaryColor: '#1e293b',
          tertiaryColor: '#0f172a',
          background: 'transparent',
          mainBkg: '#1e293b',
          nodeBorder: '#334155',
          clusterBkg: '#0f172a',
          clusterBorder: '#1e293b',
          titleColor: '#e2e8f0',
          edgeLabelBackground: '#1e293b',
          nodeTextColor: '#e2e8f0',
        },
        flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
        sequence: { useMaxWidth: true, showSequenceNumbers: true },
        state: { useMaxWidth: true },
        er: { useMaxWidth: true },
        securityLevel: 'strict',
      })

      try {
        await mermaid.parse(code)
      } catch (parseErr) {
        if (!cancelled) {
          console.error('[DiagramViewer] mermaid.parse failed:', parseErr)
          setError(FRIENDLY_ERROR)
          setRendering(false)
        }
        return
      }

      containerRef.current.innerHTML = `<div class="mermaid" id="${id}">${code}</div>`

      try {
        const { svg } = await mermaid.render(id, code)
        if (cancelled) return
        containerRef.current.innerHTML = svg
        const svgEl = containerRef.current.querySelector('svg')
        if (svgEl) {
          svgEl.style.maxWidth = '100%'
          svgEl.style.height = 'auto'
        }
        setError('')
        setRendering(false)
      } catch (err) {
        if (!cancelled) {
          console.error('[DiagramViewer] mermaid.render failed:', err)
          setError(FRIENDLY_ERROR)
          setRendering(false)
        }
      }
    }

    doRender()

    return () => {
      cancelled = true
    }
  }, [code])

  const getContainer = useCallback((): HTMLElement | null => {
    return containerRef.current
  }, [])

  const exportPng = useCallback(async () => {
    const el = getContainer()
    if (!el) return
    const svg = el.querySelector('svg')
    if (!svg) return
    setExporting('png')
    try {
      const dataUrl = await toPng(svg as unknown as HTMLElement, { quality: 1, pixelRatio: 2 })
      const link = document.createElement('a')
      link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.png`
      link.href = dataUrl
      link.click()
    } catch {
    } finally {
      setExporting(null)
    }
  }, [getContainer, title])

  const exportSvg = useCallback(async () => {
    const el = getContainer()
    if (!el) return
    const svg = el.querySelector('svg')
    if (!svg) return
    setExporting('svg')
    try {
      const dataUrl = await toSvg(svg as unknown as HTMLElement, { pixelRatio: 1 })
      const link = document.createElement('a')
      link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.svg`
      link.href = dataUrl
      link.click()
    } catch {
    } finally {
      setExporting(null)
    }
  }, [getContainer, title])

  const exportPdf = useCallback(async () => {
    const el = getContainer()
    if (!el) return
    const svg = el.querySelector('svg')
    if (!svg) return
    setExporting('pdf')
    try {
      const dataUrl = await toPng(svg as unknown as HTMLElement, { quality: 1, pixelRatio: 2 })
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px' })
      const imgProps = pdf.getImageProperties(dataUrl)
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`${title.replace(/\s+/g, '-').toLowerCase()}.pdf`)
    } catch {
    } finally {
      setExporting(null)
    }
  }, [getContainer, title])

  return (
    <div
      className={cn(
        'border-border/50 bg-card relative overflow-hidden rounded-2xl border',
        fullscreen && 'fixed inset-4 z-50 shadow-2xl',
      )}
    >
      <div className="border-border/50 bg-card/80 flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setFullscreen(!fullscreen)}
            className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <span className="bg-border/50 mx-1 h-5 w-px" />
          <button
            onClick={exportSvg}
            disabled={exporting === 'svg' || rendering}
            className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
          >
            {exporting === 'svg' ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <FileCode className="h-3 w-3" />
            )}
            SVG
          </button>
          <button
            onClick={exportPng}
            disabled={exporting === 'png' || rendering}
            className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
          >
            {exporting === 'png' ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <ImageIcon className="h-3 w-3" />
            )}
            PNG
          </button>
          <button
            onClick={exportPdf}
            disabled={exporting === 'pdf' || rendering}
            className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
          >
            {exporting === 'pdf' ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <FileText className="h-3 w-3" />
            )}
            PDF
          </button>
          <span className="bg-border/50 mx-1 h-5 w-px" />
          <button
            onClick={() => setViewSource(!viewSource)}
            className={cn(
              'flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors',
              viewSource
                ? 'bg-accent text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/50',
            )}
            title="View Source"
          >
            <Code2 className="h-3 w-3" />
            Source
          </button>
        </div>
      </div>

      <div
        className={cn(
          'relative flex items-center justify-center overflow-auto p-4 lg:p-8',
          fullscreen ? 'max-h-[calc(100vh-200px)]' : 'min-h-[400px]',
        )}
      >
        {rendering && (
          <div className="flex flex-col items-center gap-3 py-12">
            <Loader2 className="text-primary h-8 w-8 animate-spin" />
            <p className="text-muted-foreground text-xs">Rendering diagram...</p>
          </div>
        )}

        {error && (
          <div className="bg-destructive/10 border-destructive/20 text-destructive max-w-lg rounded-lg border px-4 py-3 text-xs">
            {error}
          </div>
        )}

        {viewSource && !error ? (
          <pre className="text-muted-foreground max-h-[60vh] w-full overflow-auto rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-left font-mono text-xs leading-relaxed">
            {code}
          </pre>
        ) : (
          <div
            ref={containerRef}
            className={cn(
              'flex w-full justify-center transition-opacity',
              rendering && 'absolute opacity-0',
            )}
          />
        )}
      </div>
    </div>
  )
}

function cn(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
