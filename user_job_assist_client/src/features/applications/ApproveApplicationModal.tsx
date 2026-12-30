import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { approveApplication } from '../../api/applications.api'
import type { ApplicationRecord } from '../../api/types'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { Modal } from '../../components/ui/Modal'

interface ApproveApplicationModalProps {
  application: ApplicationRecord | null
  onClose: () => void
  onApproved: (applicationId: string, editedCoverLetter: string) => void
}

function ApproveApplicationForm({
  application,
  onClose,
  onApproved,
}: {
  application: ApplicationRecord
  onClose: () => void
  onApproved: (applicationId: string, editedCoverLetter: string) => void
}) {
  const [coverLetter, setCoverLetter] = useState(application.coverLetter ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handleApprove(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const trimmed = coverLetter.trim()
      await approveApplication(
        application.applicationId,
        trimmed || undefined,
      )
      onApproved(application.applicationId, trimmed)
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="stack-md" onSubmit={(event) => void handleApprove(event)}>
      <ApiErrorAlert error={error} />

      <div className="alert alert-info">
        <span>
          Human approval gate: review or edit your cover letter below before
          marking this application <strong>approved</strong> for submission.
        </span>
      </div>

      <div className="field">
        <label htmlFor="approve-cover-letter" className="field-label">
          Cover Letter
        </label>
        <textarea
          id="approve-cover-letter"
          className="textarea"
          style={{ minHeight: 200 }}
          value={coverLetter}
          onChange={(event) => setCoverLetter(event.target.value)}
          placeholder="Write or refine your cover letter before approving..."
        />
      </div>

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <CheckCircle2 size={15} />
          {saving ? 'Approving...' : 'Approve Application'}
        </button>
      </div>
    </form>
  )
}

export function ApproveApplicationModal({
  application,
  onClose,
  onApproved,
}: ApproveApplicationModalProps) {
  const titleLabel =
    application?.jobTitle || application?.job?.title || application?.jobId || ''

  return (
    <Modal
      open={Boolean(application)}
      large
      title="Review & Approve Application"
      subtitle={
        application
          ? `${titleLabel}${application.company || application.job?.company ? ` · ${application.company || application.job?.company}` : ''}`
          : undefined
      }
      onClose={onClose}
    >
      {application && (
        <ApproveApplicationForm
          key={application.applicationId}
          application={application}
          onClose={onClose}
          onApproved={onApproved}
        />
      )}
    </Modal>
  )
}
