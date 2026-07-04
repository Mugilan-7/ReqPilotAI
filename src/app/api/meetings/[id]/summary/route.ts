import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: session.userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          select: { role: true, content: true },
        },
      },
    })

    if (!meeting) {
      return Response.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const userMessages = meeting.messages.filter((m) => m.role === 'user').map((m) => m.content)
    const allText = meeting.messages.map((m) => `[${m.role.toUpperCase()}] ${m.content}`).join('\n')

    const totalWords = allText.split(/\s+/).filter(Boolean).length

    const summary = generateSummary(userMessages, allText, meeting.duration)

    await prisma.meeting.update({
      where: { id },
      data: { summary },
    })

    return Response.json({
      success: true,
      data: {
        summary,
        stats: {
          totalMessages: meeting.messages.length,
          userMessages: userMessages.length,
          totalWords,
          duration: meeting.duration,
        },
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to generate summary' }, { status: 500 })
  }
}

function generateSummary(userMessages: string[], allText: string, duration: number): string {
  const mins = Math.floor(duration / 60)
  const secs = duration % 60
  const durationStr = `${mins}m ${secs}s`

  const topics = extractTopics(userMessages)

  const decisions = extractDecisions(userMessages)

  const actionItems = extractActionItems(userMessages)

  const keywords = extractKeywords(allText)

  return `## Meeting Summary

**Duration**: ${durationStr}
**Total Topics Discussed**: ${topics.length}

### Key Topics
${topics.map((t, i) => `${i + 1}. **${t}**`).join('\n')}

### Decisions Made
${decisions.length > 0 ? decisions.map((d) => `- ${d}`).join('\n') : '- No formal decisions recorded'}

### Action Items
${actionItems.length > 0 ? actionItems.map((a) => `- [ ] ${a}`).join('\n') : '- No action items identified'}

### Key Terms
> ${keywords.slice(0, 8).join(', ')}

---
*Summary generated from ${userMessages.length} participant contributions.*`
}

function extractTopics(messages: string[]): string[] {
  const topicIndicators = [
    'requirements',
    'architecture',
    'design',
    'implementation',
    'testing',
    'deployment',
    'performance',
    'security',
    'database',
    'api',
    'frontend',
    'backend',
    'integration',
    'authentication',
    'authorization',
    'scalability',
    'migration',
    'refactoring',
    'documentation',
    'workflow',
    'dashboard',
    'analytics',
    'reporting',
    'notification',
  ]

  const found = new Set<string>()
  const allText = messages.join(' ').toLowerCase()

  topicIndicators.forEach((topic) => {
    if (allText.includes(topic)) {
      found.add(topic.charAt(0).toUpperCase() + topic.slice(1))
    }
  })

  return found.size > 0 ? [...found] : ['General Discussion']
}

function extractDecisions(messages: string[]): string[] {
  const decisions: string[] = []
  const patterns = [
    /decided?\s+(?:to\s+)?(?:on\s+)?(.+?)(?:\.|$)/i,
    /going\s+(?:with|to)\s+(.+?)(?:\.|$)/i,
    /let'?s?\s+(.+?)(?:\.|$)/i,
    /agreed?\s+(?:to\s+)?(?:on\s+)?(.+?)(?:\.|$)/i,
    /choose?\s+(.+?)(?:\.|$)/i,
  ]

  messages.forEach((msg) => {
    patterns.forEach((pattern) => {
      const match = msg.match(pattern)
      if (match) {
        decisions.push(match[1].trim())
      }
    })
  })

  return decisions.slice(0, 5)
}

function extractActionItems(messages: string[]): string[] {
  const items: string[] = []
  const patterns = [
    /(?:need|needs)\s+to\s+(.+?)(?:\.|$)/i,
    /(?:should|must)\s+(.+?)(?:\.|$)/i,
    /(?:will|going\s+to)\s+(.+?)(?:\.|$)/i,
    /action\s+item:?\s*(.+?)(?:\.|$)/i,
    /todo:?\s*(.+?)(?:\.|$)/i,
    /follow\s*up:?\s*(.+?)(?:\.|$)/i,
  ]

  messages.forEach((msg) => {
    patterns.forEach((pattern) => {
      const match = msg.match(pattern)
      if (match) {
        items.push(match[1].trim())
      }
    })
  })

  return items.slice(0, 5)
}

function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 4)
  const stopWords = new Set([
    'about',
    'after',
    'before',
    'could',
    'would',
    'should',
    'their',
    'there',
    'which',
    'while',
    'where',
    'other',
    'being',
    'doing',
    'having',
    'thing',
    'things',
    'these',
    'those',
    'value',
    'based',
    'going',
    'need',
    'needs',
    'make',
    'made',
    'take',
    'took',
    'well',
    'also',
    'just',
    'more',
    'some',
    'than',
    'then',
    'that',
    'this',
    'very',
    'what',
    'when',
    'with',
    'your',
    'meeting',
    'voice',
    'like',
    'talk',
    'think',
    'know',
    'want',
    'good',
    'great',
    'okay',
    'right',
    'sure',
    'yes',
    'actually',
    'basically',
    'really',
    'probably',
    'maybe',
    'little',
    'kind',
    'sort',
  ])

  const freq = new Map<string, number>()
  words.forEach((w) => {
    const clean = w.replace(/[^a-z]/g, '')
    if (clean.length > 4 && !stopWords.has(clean) && !/^\d+$/.test(clean)) {
      freq.set(clean, (freq.get(clean) || 0) + 1)
    }
  })

  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1))
}
