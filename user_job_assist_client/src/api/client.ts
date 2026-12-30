import { env } from '../config/env'
import { ApiClientError } from '../utils/errorParser'
import { parseDownloadFilename } from '../utils/downloadBlob'
import { clearAccessToken, getAccessToken } from '../utils/tokenStorage'
import type { ApiErrorEnvelope, ApiSuccessEnvelope } from './types'

type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  /** Public routes (/health, /auth/register, /auth/login) skip the Bearer header. */
  auth?: boolean
  /** Set true for endpoints like /health that return raw JSON instead of { success, data }. */
  rawEnvelope?: boolean
  signal?: AbortSignal
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${env.apiBaseUrl}${normalizedPath}`
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  let message = `Request failed (${response.status})`
  let details: ApiErrorEnvelope['error']['details'] = []

  try {
    const json = (await response.json()) as Partial<ApiErrorEnvelope>
    if (json?.error?.message) {
      message = json.error.message
    }
    if (Array.isArray(json?.error?.details)) {
      details = json.error.details
    }
  } catch {
    if (response.status === 413) {
      message = 'Uploaded file exceeds the 5 MB limit.'
    } else if (response.statusText) {
      message = response.statusText
    }
  }

  return new ApiClientError(message, response.status, details)
}

function handleUnauthorized(useAuth: boolean, status: number): void {
  if (useAuth && status === 401) {
    clearAccessToken()
    unauthorizedHandler?.()
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    auth = true,
    rawEnvelope = false,
    signal,
  } = options

  const headers = new Headers()
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  if (auth) {
    const token = getAccessToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  // Never set Content-Type manually for FormData so the browser supplies the multipart boundary.
  if (body !== undefined && !isFormData) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal,
    })
  } catch (networkError) {
    const msg =
      networkError instanceof Error && networkError.name === 'AbortError'
        ? 'Request was cancelled.'
        : 'Unable to reach the backend API. Check that the server is running and CORS_ORIGIN allows this origin.'
    throw new ApiClientError(msg, 0)
  }

  if (!response.ok) {
    handleUnauthorized(auth, response.status)
    throw await parseErrorResponse(response)
  }

  if (rawEnvelope) {
    return (await response.json()) as T
  }

  const envelope = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope
  if (!envelope.success) {
    throw new ApiClientError(
      envelope.error?.message || 'Request failed',
      response.status,
      envelope.error?.details ?? [],
    )
  }

  return envelope.data
}

export async function apiDownloadBlob(
  path: string,
  fallbackFilename: string,
): Promise<{ blob: Blob; filename: string }> {
  const headers = new Headers()
  const token = getAccessToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path), {
      method: 'GET',
      headers,
    })
  } catch {
    throw new ApiClientError(
      'Unable to reach the backend API to download the resume.',
      0,
    )
  }

  if (!response.ok) {
    handleUnauthorized(true, response.status)
    throw await parseErrorResponse(response)
  }

  const blob = await response.blob()
  const filename = parseDownloadFilename(
    response.headers.get('Content-Disposition'),
    fallbackFilename,
  )

  return { blob, filename }
}
