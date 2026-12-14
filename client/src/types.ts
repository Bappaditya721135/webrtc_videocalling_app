export interface User {
  id: string
  name: string
  email: string
  profile_pic: string | null
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  user: User
}

export interface Meeting {
  id: string
  title: string
  meeting_description: string | null
  meeting_start_time: string
  meeting_end_time: string | null
  created_by: string
  created_at: string
}

export interface CreateMeetingInput {
  title: string
  meeting_description: string | null
  meeting_start_time: string
  meeting_end_time: string | null
}
