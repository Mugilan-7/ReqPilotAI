import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params

    const link = await prisma.documentShareLink.findUnique({
      where: { token },
      include: {
        document: {
          select: { id: true, title: true, type: true, content: true, updatedAt: true },
        },
      },
    })

    if (!link) {
      return NextResponse.json({ success: false, error: 'Share link not found' }, { status: 404 })
    }

    if (link.expiresAt && link.expiresAt < new Date()) {
      return NextResponse.json({ success: false, error: 'Share link has expired' }, { status: 410 })
    }

    return NextResponse.json({ success: true, data: link.document })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
