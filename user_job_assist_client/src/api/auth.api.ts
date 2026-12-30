import { apiRequest } from './client'
import type { LoginResponse, User } from './types'

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface LoginPayload {
  email: string
  password: string
}

export function registerUser(payload: RegisterPayload): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

export function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

export function getCurrentUser(): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/auth/me', {
    method: 'GET',
  })
}

export function deleteCurrentUser(): Promise<{ deleted: boolean }> {
  return apiRequest<{ deleted: boolean }>('/auth/me', {
    method: 'DELETE',
  })
}
