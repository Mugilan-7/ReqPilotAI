import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')

    const where: Record<string, unknown> = {
      organizationId: session.organizationId,
    }
    if (type) where.type = type

    const documents = await prisma.document.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json({ success: true, data: documents })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const { title, type, content } = body

    if (!title || !type) {
      return NextResponse.json(
        { success: false, error: 'Title and type are required' },
        { status: 400 },
      )
    }

    const document = await prisma.document.upsert({
      where: {
        type_organizationId: { type, organizationId: session.organizationId! },
      },
      update: { title, content },
      create: {
        title,
        type,
        content: content || '',
        organizationId: session.organizationId!,
        createdById: session.userId,
      },
    })

    return NextResponse.json({ success: true, data: document }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
