import { meetingRepository } from '../repositories/meeting.repository'
import { NotFoundError, ForbiddenError } from '../errors/AppError'

export const meetingService = {
  async list(params: {
    organizationId: string
    page: number
    limit: number
    status?: string
    projectId?: string
  }) {
    const [data, total] = await meetingRepository.findMany(params)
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
    const meeting = await meetingRepository.findById(id)
    if (!meeting) throw new NotFoundError('Meeting not found')
    return meeting
  },

  async create(data: {
    title: string
    projectId?: string | null
    userId: string
    organizationId?: string | null
  }) {
    return meetingRepository.create({
      title: data.title,
      status: 'ACTIVE' as never,
      user: { connect: { id: data.userId } },
      project: data.projectId ? { connect: { id: data.projectId } } : undefined,
      organization: data.organizationId ? { connect: { id: data.organizationId } } : undefined,
    })
  },

  async update(
    id: string,
    userId: string,
    data: {
      title?: string
      status?: string
      summary?: string | null
      duration?: number
    },
  ) {
    const meeting = await meetingRepository.findById(id)
    if (!meeting) throw new NotFoundError('Meeting not found')
    if (meeting.userId !== userId) throw new ForbiddenError('Only the host can update')

    return meetingRepository.update(id, data as never)
  },

  async delete(id: string, userId: string) {
    const meeting = await meetingRepository.findById(id)
    if (!meeting) throw new NotFoundError('Meeting not found')
    if (meeting.userId !== userId) throw new ForbiddenError('Only the host can delete')
    await meetingRepository.delete(id)
  },

  async addTranscript(meetingId: string, userId: string, data: { role: string; content: string }) {
    const meeting = await meetingRepository.findById(meetingId)
    if (!meeting) throw new NotFoundError('Meeting not found')
    if (meeting.userId !== userId) throw new ForbiddenError('Only the host can add transcripts')

    return meetingRepository.addTranscript({
      role: data.role,
      content: data.content,
      meeting: { connect: { id: meetingId } },
    })
  },

  async getTranscripts(meetingId: string) {
    const meeting = await meetingRepository.findById(meetingId)
    if (!meeting) throw new NotFoundError('Meeting not found')
    return meetingRepository.getTranscripts(meetingId)
  },
}
