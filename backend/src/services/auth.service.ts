import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'
import { randomBytes } from 'crypto'
import { env } from '../config/env'
import { userRepository } from '../repositories/user.repository'
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../errors/AppError'

const getSecret = () => new TextEncoder().encode(env.JWT_SECRET)
const BCRYPT_ROUNDS = 12

function generateToken(payload: {
  userId: string
  email: string
  role: string
  name?: string | null
  organizationId?: string | null
}) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN)
    .sign(getSecret())
}

function generateRefreshToken(): string {
  return randomBytes(48).toString('hex')
}

async function createSession(userId: string, userAgent?: string, ipAddress?: string) {
  const refreshToken = generateRefreshToken()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const { prisma } = await import('../database/prisma')
  await prisma.session.create({
    data: { userId, refreshToken, userAgent, ipAddress, expiresAt },
  })
  return refreshToken
}

export const authService = {
  async signup(data: { email: string; password: string; name?: string | null }) {
    const existing = await userRepository.findByEmail(data.email)
    if (existing) throw new ConflictError('An account with this email already exists')

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS)
    const user = await userRepository.create({
      email: data.email,
      passwordHash,
      name: data.name || null,
    })

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      organizationId: user.organizationId,
    })

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        organizationId: user.organizationId,
      },
      token,
    }
  },

  async login(data: { email: string; password: string }, userAgent?: string, ipAddress?: string) {
    const user = await userRepository.findByEmail(data.email)
    if (!user || !user.passwordHash) throw new UnauthorizedError('Invalid email or password')

    const valid = await bcrypt.compare(data.password, user.passwordHash)
    if (!valid) throw new UnauthorizedError('Invalid email or password')

    if (userAgent || ipAddress) {
      await createSession(user.id, userAgent, ipAddress)
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      organizationId: user.organizationId,
    })

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        organizationId: user.organizationId,
      },
      token,
    }
  },

  async googleLogin(data: { credential: string }) {
    const { prisma } = await import('../database/prisma')

    const ticketPayload = JSON.parse(
      Buffer.from(data.credential.split('.')[1], 'base64').toString(),
    )
    const { email, sub: googleId, name, picture } = ticketPayload

    if (!email) throw new BadRequestError('Google account must have an email')

    let user = await userRepository.findByGoogleId(googleId)
    if (!user) {
      user = await userRepository.findByEmail(email)
      if (user) {
        user = await userRepository.update(user.id, { googleId })
      } else {
        user = await userRepository.create({
          email,
          googleId,
          name: name || null,
        })
        if (picture) {
          await userRepository.update(user.id, { avatarUrl: picture })
        }
      }
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      organizationId: user.organizationId,
    })

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        organizationId: user.organizationId,
      },
      token,
    }
  },

  async forgotPassword(email: string) {
    const user = await userRepository.findByEmail(email)
    if (!user) return

    const resetToken = randomBytes(32).toString('hex')
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000)
    await userRepository.update(user.id, { resetToken, resetTokenExp })

    const { sendPasswordResetEmail } = await import('../config/email')
    await sendPasswordResetEmail(email, resetToken)
  },

  async resetPassword(data: { email: string; token: string; password: string }) {
    const user = await userRepository.findByResetToken(data.token)
    if (!user || user.email !== data.email)
      throw new BadRequestError('Invalid or expired reset token')

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS)
    await userRepository.update(user.id, {
      passwordHash,
      resetToken: null,
      resetTokenExp: null,
    })
  },

  async getProfile(userId: string) {
    const user = await userRepository.findById(userId)
    if (!user) throw new NotFoundError('User not found')

    const sessions = await userRepository.getSessions(userId)

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      role: user.role,
      organizationId: user.organizationId,
      createdAt: user.createdAt.toISOString(),
      sessions: sessions.map((s) => ({
        id: s.id,
        userAgent: s.userAgent,
        ipAddress: s.ipAddress,
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
      })),
    }
  },

  async updateProfile(
    userId: string,
    data: {
      name?: string | null
      avatarUrl?: string | null
      currentPassword?: string | null
      newPassword?: string | null
    },
  ) {
    const user = await userRepository.findById(userId)
    if (!user) throw new NotFoundError('User not found')

    const updateData: Record<string, unknown> = {}

    if (data.name !== undefined) updateData.name = data.name
    if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl

    if (data.newPassword) {
      if (!data.currentPassword)
        throw new BadRequestError('Current password is required to set a new password')
      if (!user.passwordHash)
        throw new BadRequestError('Cannot change password for Google-only accounts')
      const valid = await bcrypt.compare(data.currentPassword, user.passwordHash)
      if (!valid) throw new BadRequestError('Current password is incorrect')
      updateData.passwordHash = await bcrypt.hash(data.newPassword, BCRYPT_ROUNDS)
    }

    const updated = await userRepository.update(userId, updateData)
    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      avatarUrl: updated.avatarUrl,
      role: updated.role,
      organizationId: updated.organizationId,
    }
  },

  async getSessions(userId: string) {
    return userRepository.getSessions(userId)
  },

  async revokeSession(sessionId: string) {
    await userRepository.deleteSession(sessionId)
  },

  async revokeAllSessions(userId: string) {
    await userRepository.deleteAllSessions(userId)
  },

  async getMe(userId: string) {
    const user = await userRepository.findById(userId)
    if (!user) throw new NotFoundError('User not found')
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      role: user.role,
      organizationId: user.organizationId,
    }
  },
}
