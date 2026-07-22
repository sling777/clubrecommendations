export type CommitmentLevel = 'low' | 'medium' | 'high'

export type ClubSize = 'small' | 'medium' | 'large'

export type ViewKey = 'recommendations' | 'search' | 'profile' | 'saved'

export type Club = {
  id: string
  name: string
  category: string
  summary: string
  tags: string[]
  meetingDays: string[]
  commitment: CommitmentLevel
  size: ClubSize
  goals: string[]
  contact: string
}

export type StudentProfile = {
  name: string
  email: string
  interests: string[]
  availability: string[]
  commitment: CommitmentLevel
  preferredSize: ClubSize
  goals: string[]
}

export type ClubMatch = {
  club: Club
  score: number
  reasons: string[]
}
