import { prisma } from '../database/prisma'
import type { Prisma } from '@prisma/client'

export const projectRepository = {
  findMany(params: {
    organizationId: string
    page: number
    limit: number
    status?: string
    priority?: string
    search?: string
  }) {
    const where: Prisma.ProjectWhereInput = { organizationId: params.organizationId }
    if (params.status) where.status = params.status as never
    if (params.priority) where.priority = params.priority as never
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ]
    }

    return prisma.$transaction([
      prisma.project.findMany({
        where,
        include: {
          owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
          _count: {
            select: { requirements: true, documents: true, meetings: true, diagrams: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.project.count({ where }),
    ])
  },

  findById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        members: { select: { id: true, name: true, email: true, avatarUrl: true } },
        template: { select: { id: true, name: true } },
        _count: { select: { requirements: true, documents: true, meetings: true, diagrams: true } },
      },
    })
  },

  create(data: Prisma.ProjectCreateInput) {
    return prisma.project.create({ data })
  },

  update(id: string, data: Prisma.ProjectUpdateInput) {
    return prisma.project.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.project.delete({ where: { id } })
  },
}
