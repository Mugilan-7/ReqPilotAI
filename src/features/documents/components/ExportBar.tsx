'use client'

import { useCallback, useState } from 'react'
import { marked } from 'marked'
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { FileDown, FileText, FileCode, FileType, Loader2, Share2, Clock } from 'lucide-react'

interface ExportBarProps {
  content: string
  title: string
  onShare: () => void
  onVersion: () => void
}

export function ExportBar({ content, title, onShare, onVersion }: ExportBarProps) {
  const [exporting, setExporting] = useState<string | null>(null)
  const slug = title.replace(/\s+/g, '-').toLowerCase()

  const exportMarkdown = useCallback(() => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug}.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [content, slug])

  const exportHtml = useCallback(() => {
    setExporting('html')
    try {
      const html = marked.parse(content) as string
      const full = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{max-width:800px;margin:40px auto;padding:0 20px;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1a1a2e}pre{background:#f1f5f9;padding:16px;border-radius:8px;overflow-x:auto}code{background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:.9em}pre code{background:none;padding:0}table{border-collapse:collapse;width:100%}th,td{border:1px solid #e2e8f0;padding:8px 12px;text-align:left}th{background:#f8fafc}blockquote{border-left:4px solid #7c3aed;padding:8px 16px;margin:16px 0;background:#faf5ff;border-radius:0 8px 8px 0}img{max-width:100%}</style></head><body>${html}</body></html>`
      const blob = new Blob([full], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${slug}.html`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
    } finally {
      setExporting(null)
    }
  }, [content, title, slug])

  const exportDocx = useCallback(async () => {
    setExporting('docx')
    try {
      const tokens = marked.lexer(content)
      const children: Paragraph[] = []

      for (const token of tokens) {
        if (token.type === 'heading') {
          const level = token.depth as 1 | 2 | 3 | 4 | 5 | 6
          const headingMap = {
            1: HeadingLevel.HEADING_1,
            2: HeadingLevel.HEADING_2,
            3: HeadingLevel.HEADING_3,
            4: HeadingLevel.HEADING_4,
            5: HeadingLevel.HEADING_5,
            6: HeadingLevel.HEADING_6,
          }
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: token.text,
                  bold: true,
                  size: [44, 36, 28, 24, 22, 20][level - 1],
                }),
              ],
              heading: headingMap[level],
              spacing: { before: 240, after: 120 },
            }),
          )
        } else if (token.type === 'paragraph') {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: token.text, size: 22 })],
              spacing: { after: 120 },
            }),
          )
        } else if (token.type === 'list') {
          for (const item of token.items) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: `• ${item.text}`, size: 22 })],
                indent: { left: 480 },
                spacing: { after: 60 },
              }),
            )
          }
        } else if (token.type === 'code') {
          for (const line of token.text.split('\n')) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: line, font: 'Courier New', size: 18 })],
                indent: { left: 240 },
                spacing: { after: 0 },
              }),
            )
          }
          children.push(new Paragraph({ spacing: { after: 120 } }))
        }
      }

      const doc = new Document({
        title,
        sections: [{ children }],
      })

      const blob = await Packer.toBlob(doc)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${slug}.docx`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
    } finally {
      setExporting(null)
    }
  }, [content, title, slug])

  const exportPdf = useCallback(async () => {
    setExporting('pdf')
    try {
      const html = marked.parse(content) as string
      const container = document.createElement('div')
      container.innerHTML = html
      container.style.cssText =
        'padding:40px;font-family:system-ui;max-width:800px;line-height:1.6;color:#1a1a2e;background:white'
      container.style.position = 'fixed'
      container.style.left = '-9999px'
      container.style.top = '0'
      document.body.appendChild(container)

      // Style elements
      container.querySelectorAll('pre').forEach((el) => {
        ;(el as HTMLElement).style.cssText =
          'background:#f1f5f9;padding:16px;border-radius:8px;overflow-x:auto'
      })
      container.querySelectorAll('code').forEach((el) => {
        ;(el as HTMLElement).style.cssText =
          'background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:0.9em'
      })
      container.querySelectorAll('table').forEach((el) => {
        ;(el as HTMLElement).style.cssText = 'border-collapse:collapse;width:100%'
      })
      container.querySelectorAll('th,td').forEach((el) => {
        ;(el as HTMLElement).style.cssText =
          'border:1px solid #e2e8f0;padding:8px 12px;text-align:left'
      })
      container.querySelectorAll('blockquote').forEach((el) => {
        ;(el as HTMLElement).style.cssText =
          'border-left:4px solid #7c3aed;padding:8px 16px;margin:16px 0;background:#faf5ff;border-radius:0 8px 8px 0'
      })

      const canvas = await toPng(container, {
        quality: 1,
        pixelRatio: 2,
        width: container.scrollWidth,
      })
      document.body.removeChild(container)

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' })
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const imgHeight = (container.scrollHeight * pdfWidth) / container.scrollWidth
      pdf.addImage(
        canvas,
        'PNG',
        0,
        40,
        pdfWidth,
        Math.min(imgHeight, pdf.internal.pageSize.getHeight() - 80),
      )
      pdf.save(`${slug}.pdf`)
    } catch {
    } finally {
      setExporting(null)
    }
  }, [content, slug])

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={exportPdf}
        disabled={!!exporting}
        className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
      >
        {exporting === 'pdf' ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <FileText className="h-3 w-3" />
        )}
        PDF
      </button>
      <button
        onClick={exportDocx}
        disabled={!!exporting}
        className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
      >
        {exporting === 'docx' ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <FileCode className="h-3 w-3" />
        )}
        DOCX
      </button>
      <button
        onClick={exportMarkdown}
        disabled={!!exporting}
        className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
      >
        <FileType className="h-3 w-3" />
        MD
      </button>
      <button
        onClick={exportHtml}
        disabled={!!exporting}
        className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors disabled:opacity-40"
      >
        {exporting === 'html' ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <FileDown className="h-3 w-3" />
        )}
        HTML
      </button>
      <span className="bg-border/50 mx-1 h-5 w-px" />
      <button
        onClick={onShare}
        className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors"
      >
        <Share2 className="h-3 w-3" />
        Share
      </button>
      <button
        onClick={onVersion}
        className="text-muted-foreground hover:text-foreground hover:bg-accent/50 flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition-colors"
      >
        <Clock className="h-3 w-3" />
        History
      </button>
    </div>
  )
}
