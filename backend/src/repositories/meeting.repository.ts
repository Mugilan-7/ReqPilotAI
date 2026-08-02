import { prisma } from '../database/prisma'
import type { Prisma } from '@prisma/client'

export const meetingRepository = {
  findMany(params: {
    organizationId: string
    page: number
    limit: number
    status?: string
    projectId?: string
  }) {
    const where: Prisma.MeetingWhereInput = { organizationId: params.organizationId }
    if (params.status) where.status = params.status as never
    if (params.projectId) where.projectId = params.projectId

    return prisma.$transaction([
      prisma.meeting.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          project: { select: { id: true, name: true } },
          _count: { select: { transcripts: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.meeting.count({ where }),
    ])
  },

  findById(id: string) {
    return prisma.meeting.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
        transcripts: { orderBy: { createdAt: 'asc' } },
      },
    })
  },

  create(data: Prisma.MeetingCreateInput) {
    return prisma.meeting.create({ data })
  },

  update(id: string, data: Prisma.MeetingUpdateInput) {
    return prisma.meeting.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.meeting.delete({ where: { id } })
  },

  addTranscript(data: Prisma.MeetingTranscriptCreateInput) {
    return prisma.meetingTranscript.create({ data })
  },

  getTranscripts(meetingId: string) {
    return prisma.meetingTranscript.findMany({
      where: { meetingId },
      orderBy: { createdAt: 'asc' },
    })
  },
}
