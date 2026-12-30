import type { ApiErrorDetail, ConsentType } from '../api/types'

/**
 * Typed HTTP error thrown by apiClient so UI layers can inspect status codes
 * and backend error codes (e.g. CONSENT_REQUIRED, PROFILE_NOT_FOUND).
 */
export class ApiClientError extends Error {
  status: number
  code?: string
  consentType?: ConsentType
  details: ApiErrorDetail[]

  constructor(
    message: string,
    status: number,
    details: ApiErrorDetail[] = [],
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.details = details
    this.code = details[0]?.code
    this.consentType = details[0]?.consentType
  }

  get isConsentRequired(): boolean {
    return this.status === 403 && this.code === 'CONSENT_REQUIRED'
  }

  get isApprovalRequired(): boolean {
    return this.status === 403 && this.code === 'APPROVAL_REQUIRED'
  }

  get isProfileNotFound(): boolean {
    return this.status === 404 && this.code === 'PROFILE_NOT_FOUND'
  }

  get isDailyLimitExceeded(): boolean {
    return this.status === 429 && this.code === 'DAILY_LIMIT_EXCEEDED'
  }
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof ApiClientError) {
    if (error.status === 413) {
      return 'File exceeds the 5 MB upload limit. Please upload a smaller PDF or DOCX.'
    }
    if (error.isDailyLimitExceeded) {
      return 'Daily application submission limit reached (20/day). Please try again tomorrow.'
    }
    if (error.status === 429) {
      return error.message || 'Too many requests. Please wait a moment and try again.'
    }
    return error.message || fallback
  }

  if (error instanceof Error) {
    return error.message || fallback
  }

  return fallback
}

export function getValidationMessages(error: unknown): string[] {
  if (!(error instanceof ApiClientError) || error.details.length === 0) {
    return []
  }

  return error.details
    .filter((item) => Boolean(item.message))
    .map((item) => (item.path ? `${item.path}: ${item.message}` : String(item.message)))
}
