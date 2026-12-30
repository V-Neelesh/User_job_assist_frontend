import { apiRequest } from './client'
import type {
  ApplicationListResponse,
  ApplicationRecord,
  ApplicationStatus,
  ApproveApplicationResponse,
  PostSubmitStatus,
  PrepareApplicationResponse,
  SubmitApplicationResponse,
} from './types'

export function prepareApplication(payload: {
  jobId: string
  resumeId?: string
  coverLetter?: string
}): Promise<PrepareApplicationResponse> {
  return apiRequest<PrepareApplicationResponse>('/applications/prepare', {
    method: 'POST',
    body: payload,
  })
}

export function approveApplication(
  applicationId: string,
  editedCoverLetter?: string,
): Promise<ApproveApplicationResponse> {
  return apiRequest<ApproveApplicationResponse>(
    `/applications/${encodeURIComponent(applicationId)}/approve`,
    {
      method: 'POST',
      body:
        editedCoverLetter !== undefined ? { editedCoverLetter } : {},
    },
  )
}

export function submitApplication(
  applicationId: string,
): Promise<SubmitApplicationResponse> {
  return apiRequest<SubmitApplicationResponse>(
    `/applications/${encodeURIComponent(applicationId)}/submit`,
    {
      method: 'POST',
    },
  )
}

export function getApplications(params: {
  status?: ApplicationStatus | ''
  page?: number
  limit?: number
} = {}): Promise<ApplicationListResponse> {
  const query = new URLSearchParams()
  if (params.status) query.set('status', params.status)
  if (params.page !== undefined) query.set('page', String(params.page))
  if (params.limit !== undefined) query.set('limit', String(params.limit))

  const suffix = query.toString() ? `?${query.toString()}` : ''
  return apiRequest<ApplicationListResponse>(`/applications${suffix}`, {
    method: 'GET',
  })
}

export function updateApplicationStatus(
  applicationId: string,
  status: PostSubmitStatus,
): Promise<{ application: ApplicationRecord }> {
  return apiRequest<{ application: ApplicationRecord }>(
    `/applications/${encodeURIComponent(applicationId)}/status`,
    {
      method: 'PATCH',
      body: { status },
    },
  )
}
