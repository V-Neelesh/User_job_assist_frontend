import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Trash2 } from 'lucide-react'
import {
  getConsents,
  setAutoApplyConsent,
  setJobSearchConsent,
} from '../../api/consent.api'
import type { AutoApplyMode, ConsentState } from '../../api/types'
import { useAuth } from '../../app/authContext'
import { HealthBadge } from '../../components/layout/HealthBadge'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { env } from '../../config/env'

export function SettingsPage() {
  const { user, profile, deleteAccount } = useAuth()
  const navigate = useNavigate()

  const [consents, setConsents] = useState<ConsentState | null>(null)
  const [autoMode, setAutoMode] = useState<AutoApplyMode>('link')
  const [loadingConsents, setLoadingConsents] = useState(true)
  const [savingConsent, setSavingConsent] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function fetchInitialConsents() {
      try {
        const data = await getConsents()
        if (cancelled) return
        setConsents(data)
        setAutoMode(data.auto_apply.mode || 'link')
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setLoadingConsents(false)
      }
    }
    void fetchInitialConsents()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleToggleJobSearch(granted: boolean) {
    setSavingConsent(true)
    setError(null)
    try {
      const updated = await setJobSearchConsent(granted)
      setConsents(updated)
    } catch (err) {
      setError(err)
    } finally {
      setSavingConsent(false)
    }
  }

  async function handleUpdateAutoApply(granted: boolean, mode: AutoApplyMode) {
    setSavingConsent(true)
    setError(null)
    try {
      const updated = await setAutoApplyConsent(granted, mode)
      setConsents(updated)
      setAutoMode(updated.auto_apply.mode || mode)
    } catch (err) {
      setError(err)
    } finally {
      setSavingConsent(false)
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true)
    setError(null)
    try {
      await deleteAccount()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err)
      setDeleting(false)
      setConfirmDeleteOpen(false)
    }
  }

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage permissions, API connection health, and your account data.
          </p>
        </div>
      </div>

      <ApiErrorAlert error={error} />

      <div className="grid-2">
        <section className="card stack-sm">
          <h2 className="card-title">Account &amp; Profile</h2>
          {user && (
            <div className="stack-xs small">
              <div>
                <span className="muted">Name:</span> <strong>{user.name}</strong>
              </div>
              <div>
                <span className="muted">Email:</span> <strong>{user.email}</strong>
              </div>
              <div>
                <span className="muted">User ID:</span>{' '}
                <span className="mono">{user.id}</span>
              </div>
            </div>
          )}
          <div className="divider" />
          <div className="row-between">
            <span className="small muted">
              Target Role:{' '}
              <strong>{profile?.targetRole || 'Not configured yet'}</strong>
            </span>
            <Link to="/onboarding" className="btn btn-secondary btn-sm">
              Edit Career Goal
            </Link>
          </div>
        </section>

        <section className="card stack-sm">
          <h2 className="card-title">Backend Connection</h2>
          <p className="small muted">
            Configured API URL:{' '}
            <span className="mono">{env.apiBaseUrl}</span>
          </p>
          <HealthBadge />
        </section>
      </div>

      <section className="card stack-md">
        <div className="row">
          <Shield size={18} color="var(--primary)" />
          <div>
            <h2 className="card-title">Explicit Permissions &amp; Consent</h2>
            <p className="card-description">
              Job search and application preparation require your explicit opt-in.
            </p>
          </div>
        </div>

        {loadingConsents ? (
          <p className="muted small">Loading consent settings...</p>
        ) : consents ? (
          <div className="stack-md">
            <div className="row-between">
              <div className="stack-xs">
                <strong>Job Search Consent (job_search)</strong>
                <span className="small muted">
                  Allows searching &amp; scoring job matches.{' '}
                  {consents.job_search.timestamp
                    ? `Updated: ${new Date(consents.job_search.timestamp).toLocaleString()}`
                    : 'Not granted yet'}
                </span>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${
                  consents.job_search.granted ? 'btn-secondary' : 'btn-primary'
                }`}
                disabled={savingConsent}
                onClick={() =>
                  void handleToggleJobSearch(!consents.job_search.granted)
                }
              >
                {consents.job_search.granted ? 'Revoke' : 'Grant'}
              </button>
            </div>

            <div className="divider" />

            <div className="row-between">
              <div className="stack-xs">
                <strong>Application Preparation Consent (auto_apply)</strong>
                <span className="small muted">
                  Allows preparing &amp; submitting approved applications. Every
                  application still requires human approval first.{' '}
                  {consents.auto_apply.timestamp
                    ? `Updated: ${new Date(consents.auto_apply.timestamp).toLocaleString()}`
                    : 'Not granted yet'}
                </span>
              </div>

              <div className="row">
                <select
                  aria-label="Auto-apply mode"
                  className="select"
                  style={{ width: 'auto' }}
                  value={autoMode}
                  disabled={savingConsent}
                  onChange={(event) => {
                    const nextMode = event.target.value as AutoApplyMode
                    setAutoMode(nextMode)
                    if (consents.auto_apply.granted) {
                      void handleUpdateAutoApply(true, nextMode)
                    }
                  }}
                >
                  <option value="link">Safe Apply Link (link)</option>
                  <option value="gmail">Gmail Integration (gmail)</option>
                </select>

                <button
                  type="button"
                  className={`btn btn-sm ${
                    consents.auto_apply.granted ? 'btn-secondary' : 'btn-primary'
                  }`}
                  disabled={savingConsent}
                  onClick={() =>
                    void handleUpdateAutoApply(
                      !consents.auto_apply.granted,
                      autoMode,
                    )
                  }
                >
                  {consents.auto_apply.granted ? 'Revoke' : 'Grant'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section
        className="card stack-sm"
        style={{ borderColor: 'var(--danger-border)' }}
      >
        <div className="row-between">
          <div>
            <h2 className="card-title" style={{ color: 'var(--danger)' }}>
              Danger Zone
            </h2>
            <p className="card-description">
              Permanently delete your account, career profile, uploaded resumes,
              consents, job matches, applications, and AI Copilot sessions.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmDeleteOpen(true)}
          >
            <Trash2 size={15} />
            Delete Account
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete your account?"
        description="This action permanently removes your account and cascades across your profile, resumes, consents, matched jobs, applications, and agent session history. This cannot be undone."
        confirmLabel="Yes, Delete My Account"
        danger
        busy={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => void handleDeleteAccount()}
      />
    </div>
  )
}
