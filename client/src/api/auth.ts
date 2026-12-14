import { api, tokenStore } from './client'
import type { AuthResponse, User } from '../types'

export async function signIn(email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/auth/signin', { email, password })
  tokenStore.save(data.access_token, data.refresh_token)
  return data
}

export async function signUp(name: string, email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/auth/signup', { name, email, password })
  tokenStore.save(data.access_token, data.refresh_token)
  return data
}

export async function getProfile() {
  const { data } = await api.get<User>('/user/me')
  return data
}
