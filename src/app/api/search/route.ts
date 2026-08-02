import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { getUserProjectIds } from '@/lib/membership'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q') || ''

    if (!q.trim()) {
      return Response.json({ success: true, data: [] })
    }

    const projectIds = await getUserProjectIds(session.userId)

    const projects = await prisma.project.findMany({
      where: {
        id: { in: projectIds },
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
      },
      take: 5,
    })

    const requirements = await prisma.requirement.findMany({
      where: {
        projectId: { in: projectIds },
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        title: true,
        projectId: true,
        project: { select: { name: true } },
      },
      take: 5,
    })

    const documents = await prisma.document.findMany({
      where: {
        organizationId: session.organizationId!,
        OR: [{ projectId: { in: projectIds } }, { projectId: null }],
        title: { contains: q, mode: 'insensitive' },
      },
      select: {
        id: true,
        title: true,
        type: true,
      },
      take: 5,
    })

    const meetings = await prisma.meeting.findMany({
      where: {
        projectId: { in: projectIds },
        title: { contains: q, mode: 'insensitive' },
      },
      select: {
        id: true,
        title: true,
        status: true,
      },
      take: 5,
    })

    const results: Array<{ label: string; type: string; id: string; sublabel?: string }> = [
      ...projects.map((p) => ({
        label: p.name,
        type: 'Project',
        id: p.id,
        sublabel: p.description || undefined,
      })),
      ...requirements.map((r) => ({
        label: r.title,
        type: 'Requirement',
        id: r.id,
        sublabel: r.project?.name || undefined,
      })),
      ...documents.map((d) => ({ label: d.title, type: 'Document', id: d.id })),
      ...meetings.map((m) => ({ label: m.title, type: 'Meeting', id: m.id })),
    ]

    return Response.json({ success: true, data: results })
  } catch (err) {
    console.error('[SEARCH] Failed:', err)
    return Response.json({ success: false, error: 'Search failed' }, { status: 500 })
  }
}
