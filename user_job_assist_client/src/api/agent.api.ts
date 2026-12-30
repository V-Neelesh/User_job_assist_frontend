import { apiRequest } from './client'
import type {
  AgentChatResponse,
  AgentRunDetail,
  AgentSessionDetail,
  AgentSessionSummary,
} from './types'

export function sendAgentMessage(payload: {
  message: string
  sessionId?: string
  resumeId?: string
}): Promise<AgentChatResponse> {
  return apiRequest<AgentChatResponse>('/agent/chat', {
    method: 'POST',
    body: payload,
  })
}

export function getAgentRun(runId: string): Promise<AgentRunDetail> {
  return apiRequest<AgentRunDetail>(`/agent/runs/${encodeURIComponent(runId)}`, {
    method: 'GET',
  })
}

export function getAgentSessions(): Promise<{ sessions: AgentSessionSummary[] }> {
  return apiRequest<{ sessions: AgentSessionSummary[] }>('/agent/sessions', {
    method: 'GET',
  })
}

export function getAgentSession(sessionId: string): Promise<AgentSessionDetail> {
  return apiRequest<AgentSessionDetail>(
    `/agent/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: 'GET',
    },
  )
}

export function deleteAgentSession(
  sessionId: string,
): Promise<{ deleted: boolean }> {
  return apiRequest<{ deleted: boolean }>(
    `/agent/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: 'DELETE',
    },
  )
}
