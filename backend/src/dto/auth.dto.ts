export interface LoginDto {
  email: string
  password: string
}

export interface SignupDto {
  email: string
  password: string
  name?: string | null
}

export interface ForgotPasswordDto {
  email: string
}

export interface ResetPasswordDto {
  email: string
  token: string
  password: string
}

export interface UpdateProfileDto {
  name?: string | null
  avatarUrl?: string | null
  currentPassword?: string | null
  newPassword?: string | null
}

export interface GoogleLoginDto {
  credential: string
}

export interface AuthResponse {
  user: {
    id: string
    email: string
    name: string | null
    avatarUrl: string | null
    role: string
    organizationId: string | null
  }
  token: string
}

export interface UserProfileResponse {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  role: string
  organizationId: string | null
  createdAt: string
  sessions: {
    id: string
    userAgent: string | null
    ipAddress: string | null
    createdAt: string
    expiresAt: string
  }[]
}
