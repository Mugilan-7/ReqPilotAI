export const APP_NAME = 'ReqPilot AI'
export const APP_DESCRIPTION = 'Intelligent Requirements Management Platform'
export const APP_TAGLINE = 'Ship better products with AI-powered requirements'

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  PROJECTS: '/projects',
  PROJECT_DETAIL: (id: string) => `/projects/${id}`,
  REQUIREMENTS: '/requirements',
  REQUIREMENT_DETAIL: (id: string) => `/requirements/${id}`,
  AI_ANALYST: '/ai-analyst',
  AI_INSIGHTS: '/ai-insights',
  TEAM: '/team',
  SETTINGS: '/settings',
} as const

export const API_ROUTES = {
  AUTH_LOGIN: '/api/auth/login',
  AUTH_SIGNUP: '/api/auth/signup',
  AUTH_LOGOUT: '/api/auth/logout',
  AUTH_GOOGLE: '/api/auth/google',
  AUTH_FORGOT_PASSWORD: '/api/auth/forgot-password',
  AUTH_RESET_PASSWORD: '/api/auth/reset-password',
  AUTH_ME: '/api/auth/me',
  AUTH_PROFILE: '/api/auth/profile',
  AUTH_SESSIONS: '/api/auth/sessions',
  PROJECTS: '/api/projects',
  REQUIREMENTS: '/api/requirements',
  AI: '/api/ai',
  TEAM: '/api/team',
  ACTIVITY: '/api/activity',
} as const
