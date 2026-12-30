import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { setAutoApplyConsent, setJobSearchConsent } from '../../api/consent.api'
import type { AutoApplyMode, ConsentType } from '../../api/types'
import { ApiErrorAlert } from './ApiErrorAlert'
import { Modal } from './Modal'

interface ConsentModalProps {
  open: boolean
  consentType: ConsentType | null
  onClose: () => void
  onGranted: () => void
}

export function ConsentModal({
  open,
  consentType,
  onClose,
  onGranted,
}: ConsentModalProps) {
  const [mode, setMode] = useState<AutoApplyMode>('link')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  if (!consentType) return null

  const isJobSearch = consentType === 'job_search'
  const title = isJobSearch
    ? 'Grant Job Search Permission'
    : 'Grant Application Preparation Permission'

  async function handleGrant() {
    setSaving(true)
    setError(null)
    try {
      if (isJobSearch) {
        await setJobSearchConsent(true)
      } else {
        await setAutoApplyConsent(true, mode)
      }
      onGranted()
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="stack-md">
        <ApiErrorAlert error={error} />

        <div className="alert alert-info">
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            {isJobSearch ? (
              <p>
                Allow the backend to search external job boards and score job
                matches against your profile and resume. You can revoke this at
                any time in Settings.
              </p>
            ) : (
              <p>
                Allow the backend to prepare and submit job applications on your
                behalf. Every application still stays in{' '}
                <strong>prepared</strong> status until you explicitly review and
                approve it. Third-party job-site passwords are never requested or
                stored.
              </p>
            )}
          </div>
        </div>

        {!isJobSearch && (
          <div className="field">
            <label htmlFor="consent-auto-apply-mode" className="field-label">
              Submission mode
            </label>
            <select
              id="consent-auto-apply-mode"
              className="select"
              value={mode}
              onChange={(event) => setMode(event.target.value as AutoApplyMode)}
            >
              <option value="link">
                Safe Apply Link (opens external application URL for you)
              </option>
              <option value="gmail">
                Gmail Integration (sends via connected backend email flow)
              </option>
            </select>
          </div>
        )}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Not now
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void handleGrant()}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Grant Permission'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
