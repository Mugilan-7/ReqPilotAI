import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { getProjectAccess } from '@/lib/membership'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')
    const projectId = searchParams.get('projectId')

    if (projectId) {
      const access = await getProjectAccess(projectId, session.userId)
      if (!access) {
        return NextResponse.json(
          { success: false, error: 'You do not have access to this project' },
          { status: 403 },
        )
      }
    }

    const where: Record<string, unknown> = {
      organizationId: session.organizationId,
    }
    if (type) where.type = type
    if (projectId) where.projectId = projectId

    const documents = await prisma.document.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    })

    const stored = documents.length
    const aiGenerated = documents.filter(
      (d: { source?: string; status?: string }) => d.source === 'AI' && d.status === 'GENERATED',
    ).length

    return NextResponse.json({
      success: true,
      data: documents,
      stats: { stored, aiGenerated },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const { title, type, content, projectId } = body

    if (!title || !type) {
      return NextResponse.json(
        { success: false, error: 'Title and type are required' },
        { status: 400 },
      )
    }

    if (projectId) {
      const access = await getProjectAccess(projectId, session.userId)
      if (!access) {
        return NextResponse.json(
          { success: false, error: 'You do not have access to this project' },
          { status: 403 },
        )
      }
    }

    let document
    if (projectId) {
      const existing = await prisma.document.findFirst({
        where: { projectId, type, organizationId: session.organizationId! },
      })
      if (existing) {
        document = await prisma.document.update({
          where: { id: existing.id },
          data: { title, content },
        })
      } else {
        document = await prisma.document.create({
          data: {
            title,
            type,
            content: content || '',
            organizationId: session.organizationId!,
            createdById: session.userId,
            projectId,
          },
        })
      }
    } else {
      const existing = await prisma.document.findFirst({
        where: { type, organizationId: session.organizationId!, projectId: null },
      })
      if (existing) {
        document = await prisma.document.update({
          where: { id: existing.id },
          data: { title, content },
        })
      } else {
        document = await prisma.document.create({
          data: {
            title,
            type,
            content: content || '',
            organizationId: session.organizationId!,
            createdById: session.userId,
            projectId: null,
          },
        })
      }
    }

    await prisma.activityLog.create({
      data: {
        action: 'CREATED',
        entity: 'DOCUMENT',
        entityId: document.id,
        userId: session.userId,
        metadata: { title: document.title, type: document.type },
      },
    })

    return NextResponse.json({ success: true, data: document }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
