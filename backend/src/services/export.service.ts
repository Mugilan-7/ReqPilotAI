import { exportRepository } from '../repositories/export.repository'
import { NotFoundError, ForbiddenError } from '../errors/AppError'

export const exportService = {
  async list(params: {
    userId: string
    page: number
    limit: number
    status?: string
    projectId?: string
  }) {
    const [data, total] = await exportRepository.findMany(params)
    return {
      data,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit),
      },
    }
  },

  async getById(id: string, userId: string) {
    const exp = await exportRepository.findById(id)
    if (!exp) throw new NotFoundError('Export not found')
    if (exp.createdById !== userId) throw new ForbiddenError('Access denied')
    return exp
  },

  async create(data: {
    format: string
    projectId: string
    config?: Record<string, unknown>
    createdById: string
  }) {
    return exportRepository.create({
      format: data.format as never,
      status: 'PENDING' as never,
      config: data.config as never,
      project: { connect: { id: data.projectId } },
      createdBy: { connect: { id: data.createdById } },
    })
  },

  async delete(id: string, userId: string) {
    const exp = await exportRepository.findById(id)
    if (!exp) throw new NotFoundError('Export not found')
    if (exp.createdById !== userId) throw new ForbiddenError('Only the owner can delete')
    await exportRepository.delete(id)
  },
}
