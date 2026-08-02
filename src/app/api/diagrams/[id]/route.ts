import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { getDiagram, DiagramError, type DiagramRecord } from '@/lib/diagrams/service'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const doc = await getDiagram(session, id)
    return Response.json({ success: true, data: doc })
  } catch (err) {
    if (err instanceof DiagramError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    await getDiagram(session, id)

    const body = (await req.json()) as Record<string, unknown>
    const updatable: Record<string, unknown> = {}
    if (typeof body.title === 'string') updatable.title = body.title
    if (typeof body.definition === 'string') updatable.definition = body.definition

    if (Object.keys(updatable).length === 0) {
      return Response.json(
        { success: false, error: 'No updatable fields provided' },
        { status: 400 },
      )
    }

    const updated = (await prisma.diagram.update({
      where: { id },
      data: updatable,
    })) as DiagramRecord

    return Response.json({ success: true, data: updated })
  } catch (err) {
    if (err instanceof DiagramError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    await getDiagram(session, id)
    await prisma.diagram.delete({ where: { id } })
    return Response.json({ success: true })
  } catch (err) {
    if (err instanceof DiagramError) {
      return Response.json({ success: false, error: err.message }, { status: err.status })
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ success: false, error: message }, { status: 500 })
  }
}
