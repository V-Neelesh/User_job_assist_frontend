const TOKEN_KEY = 'job_assist_access_token'
const ACTIVE_RESUME_KEY_PREFIX = 'job_assist_active_resume_'

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAccessToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export function clearAccessToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getSavedResumeId(userId: string): string | null {
  try {
    return localStorage.getItem(`${ACTIVE_RESUME_KEY_PREFIX}${userId}`)
  } catch {
    return null
  }
}

export function setSavedResumeId(userId: string, resumeId: string): void {
  try {
    localStorage.setItem(`${ACTIVE_RESUME_KEY_PREFIX}${userId}`, resumeId)
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedResumeId(userId: string): void {
  try {
    localStorage.removeItem(`${ACTIVE_RESUME_KEY_PREFIX}${userId}`)
  } catch {
    // Ignore storage errors
  }
}
