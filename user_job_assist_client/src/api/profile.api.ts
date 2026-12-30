import { apiRequest } from './client'
import type { CareerGoalInput, CareerProfile } from './types'

export function getProfile(): Promise<{ profile: CareerProfile }> {
  return apiRequest<{ profile: CareerProfile }>('/profile', {
    method: 'GET',
  })
}

export function saveCareerGoal(
  payload: CareerGoalInput,
): Promise<{ profile: CareerProfile }> {
  return apiRequest<{ profile: CareerProfile }>('/profile/goal', {
    method: 'POST',
    body: payload,
  })
}
