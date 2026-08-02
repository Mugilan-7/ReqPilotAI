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

    const links = await prisma.documentShareLink.findMany({
      where: { documentId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json({ success: true, data: links })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const body = await req.json()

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

    const expiresInHours =
      typeof body.expiresInHours === 'number' &&
      body.expiresInHours > 0 &&
      body.expiresInHours <= 720
        ? body.expiresInHours
        : null
    const expiresAt = expiresInHours ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000) : null

    const link = await prisma.documentShareLink.create({
      data: {
        documentId: id,
        token: crypto.randomUUID(),
        expiresAt,
        createdById: session.userId,
      },
    })

    return NextResponse.json({ success: true, data: link }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
