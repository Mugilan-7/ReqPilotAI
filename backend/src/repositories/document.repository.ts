import { prisma } from '../database/prisma'
import type { Prisma } from '@prisma/client'

export const documentRepository = {
  findMany(params: {
    organizationId: string
    page: number
    limit: number
    type?: string
    projectId?: string
    search?: string
  }) {
    const where: Prisma.DocumentWhereInput = { organizationId: params.organizationId }
    if (params.type) where.type = params.type
    if (params.projectId) where.projectId = params.projectId
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { content: { contains: params.search, mode: 'insensitive' } },
      ]
    }

    return prisma.$transaction([
      prisma.document.findMany({
        where,
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
          project: { select: { id: true, name: true } },
          _count: { select: { versions: true, shareLinks: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.document.count({ where }),
    ])
  },

  findById(id: string) {
    return prisma.document.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
        versions: { orderBy: { version: 'desc' } },
        shareLinks: true,
      },
    })
  },

  create(data: Prisma.DocumentCreateInput) {
    return prisma.document.create({ data })
  },

  update(id: string, data: Prisma.DocumentUpdateInput) {
    return prisma.document.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.document.delete({ where: { id } })
  },

  createVersion(documentId: string, content: string, version: number, createdById: string) {
    return prisma.documentVersion.create({
      data: { documentId, content, version, createdById },
    })
  },

  createShareLink(documentId: string, createdById: string, expiresAt?: Date) {
    return prisma.documentShareLink.create({
      data: { documentId, createdById, expiresAt },
    })
  },

  findByShareToken(token: string) {
    return prisma.documentShareLink.findUnique({
      where: { token },
      include: {
        document: {
          include: { createdBy: { select: { id: true, name: true, email: true } } },
        },
      },
    })
  },
}
