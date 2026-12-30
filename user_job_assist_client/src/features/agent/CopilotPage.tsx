import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Eye, Plus, Send, Trash2 } from 'lucide-react'
import {
  deleteAgentSession,
  getAgentRun,
  getAgentSession,
  getAgentSessions,
  sendAgentMessage,
} from '../../api/agent.api'
import type {
  AgentMessage,
  AgentRunDetail,
  AgentSessionSummary,
  ConsentType,
} from '../../api/types'
import { useAuth } from '../../app/authContext'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { ConsentModal } from '../../components/ui/ConsentModal'
import { ApiClientError } from '../../utils/errorParser'
import { NextActionBar } from './NextActionBar'
import { ToolTraceViewer } from './ToolTraceViewer'

const QUICK_PROMPTS = [
  'Check my profile and resume status and tell me what to do next.',
  'Analyze my resume gaps and help me improve it.',
  'Search matching jobs for my target role.',
]

export function CopilotPage() {
  const { activeResumeId } = useAuth()
  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  const [sessions, setSessions] = useState<AgentSessionSummary[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  )
  const [messages, setMessages] = useState<AgentMessage[]>([])
  const [inspectedRunById, setInspectedRunById] = useState<
    Record<string, AgentRunDetail>
  >({})
  const [openTraceRunIds, setOpenTraceRunIds] = useState<
    Record<string, boolean>
  >({})
  const [loadingRunId, setLoadingRunId] = useState<string | null>(null)

  const [draft, setDraft] = useState('')
  const [loadingSessions, setLoadingSessions] = useState(true)
  const [loadingSessionDetail, setLoadingSessionDetail] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [consentPromptType, setConsentPromptType] =
    useState<ConsentType | null>(null)

  const refreshSessions = useCallback(async () => {
    setLoadingSessions(true)
    try {
      const data = await getAgentSessions()
      setSessions(data.sessions)
    } catch (err) {
      setError(err)
    } finally {
      setLoadingSessions(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function fetchInitialSessions() {
      try {
        const data = await getAgentSessions()
        if (!cancelled) setSessions(data.sessions)
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setLoadingSessions(false)
      }
    }
    void fetchInitialSessions()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSelectSession(sessionId: string) {
    setSelectedSessionId(sessionId)
    setLoadingSessionDetail(true)
    setError(null)
    try {
      const detail = await getAgentSession(sessionId)
      const runsById: Record<string, AgentRunDetail> = {}
      for (const run of detail.runs ?? []) {
        runsById[run.runId] = run
      }
      setInspectedRunById((prev) => ({ ...prev, ...runsById }))
      setMessages(detail.messages ?? [])
    } catch (err) {
      setError(err)
    } finally {
      setLoadingSessionDetail(false)
    }
  }

  function handleNewSession() {
    setSelectedSessionId(null)
    setMessages([])
    setError(null)
    inputRef.current?.focus()
  }

  async function sendMessageText(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return

    setSending(true)
    setError(null)

    const optimisticUserMsg: AgentMessage = {
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimisticUserMsg])
    setDraft('')

    try {
      const res = await sendAgentMessage({
        message: trimmed,
        sessionId: selectedSessionId ?? undefined,
        resumeId: activeResumeId ?? undefined,
      })

      setSelectedSessionId(res.sessionId)
      const assistantMsg: AgentMessage = {
        role: 'assistant',
        content: res.reply,
        runId: res.runId,
        nextAction: res.nextAction,
        steps: res.steps,
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, assistantMsg])
      setOpenTraceRunIds((prev) => ({ ...prev, [res.runId]: true }))
      void refreshSessions()
    } catch (err) {
      if (err instanceof ApiClientError && err.isConsentRequired) {
        setConsentPromptType(err.consentType || 'job_search')
      }
      setError(err)
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void sendMessageText(draft)
  }

  async function handleToggleInspectRun(runId: string) {
    const isCurrentlyOpen = Boolean(openTraceRunIds[runId])
    setOpenTraceRunIds((prev) => ({ ...prev, [runId]: !isCurrentlyOpen }))

    if (!isCurrentlyOpen && !inspectedRunById[runId]) {
      setLoadingRunId(runId)
      try {
        const runDetail = await getAgentRun(runId)
        setInspectedRunById((prev) => ({ ...prev, [runId]: runDetail }))
      } catch (err) {
        setError(err)
      } finally {
        setLoadingRunId(null)
      }
    }
  }

  async function handleDeleteSession() {
    if (!deleteTargetId) return
    setDeleting(true)
    setError(null)
    try {
      await deleteAgentSession(deleteTargetId)
      if (selectedSessionId === deleteTargetId) {
        setSelectedSessionId(null)
        setMessages([])
      }
      setDeleteTargetId(null)
      await refreshSessions()
    } catch (err) {
      setError(err)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Agent Copilot</h1>
          <p className="page-subtitle">
            Multi-turn Gemini assistant with inspectable tool execution traces
            and guided next actions.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleNewSession}
        >
          <Plus size={15} />
          New Chat Session
        </button>
      </div>

      <ApiErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="copilot-layout">
        <aside className="card copilot-sidebar">
          <div className="row-between">
            <h2 className="card-title">Sessions</h2>
            <span className="small muted">{sessions.length}</span>
          </div>

          {loadingSessions ? (
            <p className="small muted">Loading sessions...</p>
          ) : sessions.length === 0 ? (
            <p className="small muted">
              No saved sessions yet. Send a message to start one.
            </p>
          ) : (
            <div className="stack-xs">
              {sessions.map((session) => {
                const isActive = session.sessionId === selectedSessionId
                return (
                  <div
                    key={session.sessionId}
                    className={`session-item ${isActive ? 'active' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => void handleSelectSession(session.sessionId)}
                      style={{
                        minWidth: 0,
                        flex: 1,
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: 'inherit',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 13,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {session.title || 'Untitled session'}
                      </div>
                      <div className="small muted">
                        {session.messageCount} msgs ·{' '}
                        {new Date(session.lastMessageAt).toLocaleDateString()}
                      </div>
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: 4 }}
                      aria-label="Delete session"
                      onClick={() => setDeleteTargetId(session.sessionId)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </aside>

        <section className="card stack-md" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="row-between">
            <div className="row">
              <Bot size={18} color="var(--primary)" />
              <strong>
                {selectedSessionId
                  ? `Session ${selectedSessionId.slice(0, 8)}...`
                  : 'New Copilot Conversation'}
              </strong>
            </div>
            {activeResumeId && (
              <span className="badge badge-neutral">
                Context resume: <span className="mono">{activeResumeId.slice(0, 8)}</span>
              </span>
            )}
          </div>

          <div className="divider" />

          <div className="chat-feed" style={{ flex: 1 }}>
            {loadingSessionDetail ? (
              <p className="small muted">Loading conversation history...</p>
            ) : messages.length === 0 ? (
              <div className="empty-state" style={{ borderStyle: 'solid' }}>
                <Bot size={24} color="var(--primary)" />
                <strong>Ask JobAssist Copilot anything</strong>
                <p className="small muted">
                  It can check your career goal, analyze resumes, suggest job
                  searches, and walk you through approvals.
                </p>
                <div className="chip-list" style={{ justifyContent: 'center' }}>
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="chip chip-btn"
                      onClick={() => void sendMessageText(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user'
                const runId = msg.runId
                const runDetail = runId ? inspectedRunById[runId] ?? null : null
                const traceOpen = runId ? Boolean(openTraceRunIds[runId]) : false
                const steps = runDetail?.steps ?? msg.steps ?? []

                return (
                  <div
                    key={msg.id ?? `${msg.role}-${idx}`}
                    className={`chat-bubble ${
                      isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'
                    }`}
                  >
                    <div
                      className="row-between"
                      style={{ marginBottom: 4, gap: 12 }}
                    >
                      <strong className="small">
                        {isUser ? 'You' : 'JobAssist Copilot'}
                      </strong>
                      {runId && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '2px 6px' }}
                          onClick={() => void handleToggleInspectRun(runId)}
                        >
                          <Eye size={13} />
                          {traceOpen ? 'Hide Trace' : 'Inspect Trace'}
                        </button>
                      )}
                    </div>

                    <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>

                    {!isUser && msg.nextAction && (
                      <NextActionBar
                        nextAction={msg.nextAction}
                        onGrantConsent={(type) => setConsentPromptType(type)}
                        onFocusInput={() => inputRef.current?.focus()}
                      />
                    )}

                    {!isUser && runId && traceOpen && (
                      <ToolTraceViewer
                        run={runDetail}
                        steps={steps}
                        loadingRun={loadingRunId === runId}
                      />
                    )}
                  </div>
                )
              })
            )}
          </div>

          <form className="stack-xs" onSubmit={handleSubmit}>
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <textarea
                ref={inputRef}
                className="textarea"
                style={{ flex: 1, minHeight: 68 }}
                maxLength={4000}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    if (!sending && draft.trim()) {
                      void sendMessageText(draft)
                    }
                  }
                }}
                placeholder="Ask the Copilot to review your resume, search jobs, or explain next steps... (Enter to send, Shift+Enter for newline)"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={sending || !draft.trim()}
              >
                <Send size={15} />
                {sending ? 'Thinking...' : 'Send'}
              </button>
            </div>
            <div className="row-between small muted">
              <span>{draft.length} / 4000 chars</span>
              <span>Tool calls are traced transparently per run</span>
            </div>
          </form>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete chat session?"
        description="This permanently deletes this Copilot session and its stored run traces."
        confirmLabel="Delete Session"
        danger
        busy={deleting}
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => void handleDeleteSession()}
      />

      <ConsentModal
        open={Boolean(consentPromptType)}
        consentType={consentPromptType}
        onClose={() => setConsentPromptType(null)}
        onGranted={() => setConsentPromptType(null)}
      />
    </div>
  )
}
