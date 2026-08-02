export interface CreateMeetingDto {
  title: string
  projectId?: string | null
}

export interface UpdateMeetingDto {
  title?: string
  status?: 'ACTIVE' | 'PAUSED' | 'COMPLETED'
  summary?: string | null
  duration?: number
}

export interface AddTranscriptDto {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface MeetingResponse {
  id: string
  title: string
  status: string
  summary: string | null
  duration: number
  userId: string
  projectId: string | null
  createdAt: string
  updatedAt: string
  user?: {
    id: string
    name: string | null
    email: string
  }
  project?: {
    id: string
    name: string
  } | null
  transcripts?: TranscriptResponse[]
  _count?: {
    transcripts: number
  }
}

export interface TranscriptResponse {
  id: string
  role: string
  content: string
  meetingId: string
  createdAt: string
}
