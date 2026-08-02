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

    const versions = await prisma.documentVersion.findMany({
      where: { documentId: id },
      orderBy: { version: 'desc' },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json({ success: true, data: versions })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    const latestVersion = await prisma.documentVersion.findFirst({
      where: { documentId: id },
      orderBy: { version: 'desc' },
    })

    const nextVersion = (latestVersion?.version ?? 0) + 1

    const version = await prisma.documentVersion.create({
      data: {
        documentId: id,
        content: document.content,
        version: nextVersion,
        createdById: session.userId,
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json({ success: true, data: version }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
