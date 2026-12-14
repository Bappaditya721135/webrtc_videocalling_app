import { api } from './client'
import type { CreateMeetingInput, Meeting } from '../types'

export async function getMeetings() {
  const { data } = await api.get<Meeting[]>('/meeting/get-my-meetings')
  return data
}

export async function getMeeting(id: string) {
  const { data } = await api.get<Meeting>(`/meeting/${id}`)
  return data
}

export async function createMeeting(input: CreateMeetingInput) {
  const { data } = await api.post<Meeting>('/meeting/create-new', input)
  return data
}

export interface DeleteMeetingResponse {
  message: string
  meeting: Meeting
}

export async function deleteMeeting(id: string) {
  const { data } = await api.delete<DeleteMeetingResponse>(`/meeting/${id}`)
  return data
}
