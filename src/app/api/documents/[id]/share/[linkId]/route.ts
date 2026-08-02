import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { getProjectAccess } from '@/lib/membership'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; linkId: string }> },
) {
  try {
    const session = await requireAuth()
    const { id, linkId } = await params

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

    const deleted = await prisma.documentShareLink.deleteMany({
      where: { id: linkId, documentId: id },
    })

    if (deleted.count === 0) {
      return NextResponse.json({ success: false, error: 'Share link not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
