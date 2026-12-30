import { apiRequest } from './client'
import type { AutoApplyMode, ConsentState } from './types'

export function getConsents(): Promise<ConsentState> {
  return apiRequest<ConsentState>('/consent', {
    method: 'GET',
  })
}

export function setJobSearchConsent(granted: boolean): Promise<ConsentState> {
  return apiRequest<ConsentState>('/consent/job-search', {
    method: 'POST',
    body: { granted },
  })
}

export function setAutoApplyConsent(
  granted: boolean,
  mode: AutoApplyMode = 'link',
): Promise<ConsentState> {
  return apiRequest<ConsentState>('/consent/auto-apply', {
    method: 'POST',
    body: { granted, mode },
  })
}
