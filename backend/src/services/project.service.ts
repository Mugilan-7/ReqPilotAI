import { projectRepository } from '../repositories/project.repository'
import { NotFoundError, ForbiddenError } from '../errors/AppError'

export const projectService = {
  async list(params: {
    organizationId: string
    page: number
    limit: number
    status?: string
    priority?: string
    search?: string
  }) {
    const [data, total] = await projectRepository.findMany(params)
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

  async getById(id: string) {
    const project = await projectRepository.findById(id)
    if (!project) throw new NotFoundError('Project not found')
    return project
  },

  async create(data: {
    name: string
    description?: string | null
    status?: string
    priority?: string
    dueDate?: string | null
    templateId?: string | null
    ownerId: string
    organizationId: string
  }) {
    return projectRepository.create({
      name: data.name,
      description: data.description,
      status: data.status as never,
      priority: data.priority as never,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      template: data.templateId ? { connect: { id: data.templateId } } : undefined,
      owner: { connect: { id: data.ownerId } },
      organization: { connect: { id: data.organizationId } },
    })
  },

  async update(
    id: string,
    userId: string,
    data: {
      name?: string
      description?: string | null
      status?: string
      priority?: string
      progress?: number
      dueDate?: string | null
    },
  ) {
    const project = await projectRepository.findById(id)
    if (!project) throw new NotFoundError('Project not found')
    if (project.ownerId !== userId) throw new ForbiddenError('Only the project owner can update')

    const updateData: Record<string, unknown> = {}
    if (data.name !== undefined) updateData.name = data.name
    if (data.description !== undefined) updateData.description = data.description
    if (data.status !== undefined) updateData.status = data.status
    if (data.priority !== undefined) updateData.priority = data.priority
    if (data.progress !== undefined) updateData.progress = data.progress
    if (data.dueDate !== undefined)
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null

    return projectRepository.update(id, updateData)
  },

  async delete(id: string, userId: string) {
    const project = await projectRepository.findById(id)
    if (!project) throw new NotFoundError('Project not found')
    if (project.ownerId !== userId) throw new ForbiddenError('Only the project owner can delete')
    await projectRepository.delete(id)
  },
}
