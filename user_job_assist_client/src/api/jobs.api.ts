import { apiRequest } from './client'
import type {
  JobMatchesResponse,
  JobSearchInput,
  JobSearchResponse,
  MatchedJob,
  TailorJobResponse,
} from './types'

export function searchJobs(payload: JobSearchInput): Promise<JobSearchResponse> {
  return apiRequest<JobSearchResponse>('/jobs/search', {
    method: 'POST',
    body: payload,
  })
}

export function getJobMatches(params: {
  page?: number
  limit?: number
  minScore?: number
} = {}): Promise<JobMatchesResponse> {
  const query = new URLSearchParams()
  if (params.page !== undefined) query.set('page', String(params.page))
  if (params.limit !== undefined) query.set('limit', String(params.limit))
  if (params.minScore !== undefined) query.set('minScore', String(params.minScore))

  const suffix = query.toString() ? `?${query.toString()}` : ''
  return apiRequest<JobMatchesResponse>(`/jobs/matches${suffix}`, {
    method: 'GET',
  })
}

export function getJobDetail(jobId: string): Promise<{ job: MatchedJob }> {
  return apiRequest<{ job: MatchedJob }>(`/jobs/${encodeURIComponent(jobId)}`, {
    method: 'GET',
  })
}

export function tailorJob(
  jobId: string,
  resumeId?: string,
): Promise<TailorJobResponse> {
  return apiRequest<TailorJobResponse>(
    `/jobs/${encodeURIComponent(jobId)}/tailor`,
    {
      method: 'POST',
      body: resumeId ? { resumeId } : {},
    },
  )
}
