import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { getProjectAccess } from '@/lib/membership'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const document = await prisma.document.findFirst({
      where: { id, organizationId: session.organizationId! },
    })

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 })
    }

    if (document.projectId) {
      const access = await getProjectAccess(document.projectId, session.userId)
      if (!access) {
        return NextResponse.json(
          { success: false, error: 'You do not have access to this project' },
          { status: 403 },
        )
      }
    }

    return NextResponse.json({ success: true, data: document })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const body = await req.json()
    const { title, content } = body

    const existing = await prisma.document.findFirst({
      where: { id, organizationId: session.organizationId! },
    })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 })
    }

    if (existing.projectId) {
      const access = await getProjectAccess(existing.projectId, session.userId)
      if (!access) {
        return NextResponse.json(
          { success: false, error: 'You do not have access to this project' },
          { status: 403 },
        )
      }
    }

    const document = await prisma.document.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
      },
    })

    await prisma.activityLog.create({
      data: {
        action: 'UPDATED',
        entity: 'DOCUMENT',
        entityId: document.id,
        userId: session.userId,
        metadata: { title: document.title },
      },
    })

    return NextResponse.json({ success: true, data: document })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
