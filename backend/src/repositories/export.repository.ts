import { prisma } from '../database/prisma'
import type { Prisma } from '@prisma/client'

export const exportRepository = {
  findMany(params: {
    userId: string
    page: number
    limit: number
    status?: string
    projectId?: string
  }) {
    const where: Prisma.ExportWhereInput = { createdById: params.userId }
    if (params.status) where.status = params.status as never
    if (params.projectId) where.projectId = params.projectId

    return prisma.$transaction([
      prisma.export.findMany({
        where,
        include: {
          project: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.export.count({ where }),
    ])
  },

  findById(id: string) {
    return prisma.export.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    })
  },

  create(data: Prisma.ExportCreateInput) {
    return prisma.export.create({ data })
  },

  update(id: string, data: Prisma.ExportUpdateInput) {
    return prisma.export.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.export.delete({ where: { id } })
  },
}
