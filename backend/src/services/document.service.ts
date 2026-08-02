import { documentRepository } from '../repositories/document.repository'
import { NotFoundError, ForbiddenError } from '../errors/AppError'

export const documentService = {
  async list(params: {
    organizationId: string
    page: number
    limit: number
    type?: string
    projectId?: string
    search?: string
  }) {
    const [data, total] = await documentRepository.findMany(params)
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
    const document = await documentRepository.findById(id)
    if (!document) throw new NotFoundError('Document not found')
    return document
  },

  async create(data: {
    title: string
    type: string
    content: string
    projectId?: string | null
    organizationId: string
    createdById: string
  }) {
    const doc = await documentRepository.create({
      title: data.title,
      type: data.type,
      content: data.content,
      organization: { connect: { id: data.organizationId } },
      createdBy: { connect: { id: data.createdById } },
      project: data.projectId ? { connect: { id: data.projectId } } : undefined,
    })

    await documentRepository.createVersion(doc.id, data.content, 1, data.createdById)
    return doc
  },

  async update(
    id: string,
    userId: string,
    data: { title?: string; content?: string; type?: string },
  ) {
    const document = await documentRepository.findById(id)
    if (!document) throw new NotFoundError('Document not found')
    if (document.createdById !== userId) throw new ForbiddenError('Only the author can update')

    const updateData: Record<string, unknown> = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.content !== undefined) updateData.content = data.content
    if (data.type !== undefined) updateData.type = data.type

    const updated = await documentRepository.update(id, updateData)

    if (data.content) {
      const nextVersion = (document.versions?.[0]?.version ?? 0) + 1
      await documentRepository.createVersion(id, data.content, nextVersion, userId)
    }

    return updated
  },

  async delete(id: string, userId: string) {
    const document = await documentRepository.findById(id)
    if (!document) throw new NotFoundError('Document not found')
    if (document.createdById !== userId) throw new ForbiddenError('Only the author can delete')
    await documentRepository.delete(id)
  },

  async share(id: string, userId: string, expiresInDays?: number) {
    const document = await documentRepository.findById(id)
    if (!document) throw new NotFoundError('Document not found')
    if (document.createdById !== userId) throw new ForbiddenError('Only the author can share')

    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : undefined
    return documentRepository.createShareLink(id, userId, expiresAt)
  },

  async getSharedByToken(token: string) {
    const link = await documentRepository.findByShareToken(token)
    if (!link) throw new NotFoundError('Share link not found')
    if (link.expiresAt && link.expiresAt < new Date())
      throw new NotFoundError('Share link has expired')
    return link
  },
}
