import { prisma } from '../database/prisma'

export const analystRepository = {
  async create(data: { projectIdea: string; userId: string; projectId?: string }) {
    return prisma.requirementAnalysis.create({
      data: {
        projectIdea: data.projectIdea,
        userId: data.userId,
        projectId: data.projectId ?? null,
        context: {
          coveredAreas: [],
          identifiedRequirements: [],
          currentQuestion: '',
          questionsAsked: 0,
          isComplete: false,
        } as never,
      },
    })
  },

  async findById(id: string) {
    return prisma.requirementAnalysis.findUnique({
      where: { id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    })
  },

  async findByUser(userId: string, page = 1, limit = 20) {
    const [data, total] = await prisma.$transaction([
      prisma.requirementAnalysis.findMany({
        where: { userId },
        include: { _count: { select: { messages: true } } },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.requirementAnalysis.count({ where: { userId } }),
    ])
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) }
  },

  async updateContext(id: string, context: Record<string, unknown>) {
    return prisma.requirementAnalysis.update({
      where: { id },
      data: { context: context as never, updatedAt: new Date() },
    })
  },

  async markComplete(id: string, summary?: string) {
    return prisma.requirementAnalysis.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        updatedAt: new Date(),
        context: summary ? ({ analysisSummary: summary } as never) : undefined,
      },
    })
  },

  async addMessage(data: {
    analysisId: string
    role: string
    content: string
    metadata?: Record<string, unknown>
  }) {
    return prisma.analysisMessage.create({
      data: {
        analysisId: data.analysisId,
        role: data.role,
        content: data.content,
        metadata: (data.metadata ?? {}) as never,
      },
    })
  },
}
