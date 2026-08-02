import { prisma } from '../database/prisma'

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } })
  },

  findByGoogleId(googleId: string) {
    return prisma.user.findUnique({ where: { googleId } })
  },

  findByResetToken(token: string) {
    return prisma.user.findFirst({
      where: { resetToken: token, resetTokenExp: { gte: new Date() } },
    })
  },

  create(data: {
    email: string
    passwordHash?: string | null
    name?: string | null
    googleId?: string | null
    organizationId?: string | null
  }) {
    return prisma.user.create({ data })
  },

  update(id: string, data: Record<string, unknown>) {
    return prisma.user.update({ where: { id }, data })
  },

  getSessions(userId: string) {
    return prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
  },

  deleteSession(sessionId: string) {
    return prisma.session.delete({ where: { id: sessionId } })
  },

  deleteAllSessions(userId: string) {
    return prisma.session.deleteMany({ where: { userId } })
  },
}
