import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireAuth()

    const templates = await prisma.template.findMany({
      where: { organizationId: session.organizationId! },
      orderBy: { name: 'asc' },
      include: {
        createdBy: { select: { id: true, name: true } },
        _count: { select: { projects: true } },
      },
    })

    return Response.json({ success: true, data: templates })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch templates' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const { name, description, icon, defaultStatus, defaultPriority, category } = body

    if (!name || !name.trim()) {
      return Response.json({ success: false, error: 'Template name is required' }, { status: 400 })
    }

    if (!session.organizationId) {
      return Response.json({ success: false, error: 'No organization found' }, { status: 400 })
    }

    const template = await prisma.template.create({
      data: {
        name: name.trim(),
        description: description || null,
        icon: icon || null,
        defaultStatus: defaultStatus || 'ACTIVE',
        defaultPriority: defaultPriority || 'MEDIUM',
        category: category || null,
        organization: { connect: { id: session.organizationId } },
        createdBy: { connect: { id: session.userId } },
      },
    })

    return Response.json({ success: true, data: template }, { status: 201 })
  } catch {
    return Response.json({ success: false, error: 'Failed to create template' }, { status: 500 })
  }
}
