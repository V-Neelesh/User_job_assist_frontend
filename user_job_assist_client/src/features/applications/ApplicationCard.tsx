import { CheckCircle2, ExternalLink, Send } from 'lucide-react'
import type { ApplicationRecord, PostSubmitStatus } from '../../api/types'
import { StatusBadge } from '../../components/ui/StatusBadge'

interface ApplicationCardProps {
  application: ApplicationRecord
  submittingId: string | null
  updatingId: string | null
  onReviewApprove: (application: ApplicationRecord) => void
  onSubmit: (application: ApplicationRecord) => void
  onChangeOutcome: (applicationId: string, status: PostSubmitStatus) => void
}

const POST_SUBMIT_OPTIONS: PostSubmitStatus[] = [
  'interview',
  'offer',
  'rejected',
  'withdrawn',
]

export function ApplicationCard({
  application,
  submittingId,
  updatingId,
  onReviewApprove,
  onSubmit,
  onChangeOutcome,
}: ApplicationCardProps) {
  const title =
    application.jobTitle || application.job?.title || `Job ${application.jobId}`
  const company = application.company || application.job?.company
  const applyUrl = application.applyUrl || application.job?.applyUrl

  const isSubmitting = submittingId === application.applicationId
  const isUpdating = updatingId === application.applicationId
  const canUpdateOutcome =
    application.status === 'submitted' ||
    application.status === 'interview' ||
    application.status === 'offer' ||
    application.status === 'rejected' ||
    application.status === 'withdrawn'

  return (
    <article className="card stack-sm">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="stack-xs">
          <div className="row">
            <h3 className="card-title">{title}</h3>
            <StatusBadge status={application.status} />
          </div>
          <p className="small muted">
            {company ? <strong>{company}</strong> : null}
            {company ? ' · ' : ''}
            App ID: <span className="mono">{application.applicationId}</span>
            {application.resumeId && (
              <>
                {' '}
                · Resume:{' '}
                <span className="mono">{application.resumeId.slice(0, 8)}</span>
              </>
            )}
          </p>
        </div>

        {applyUrl && (
          <a
            href={applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            Apply URL <ExternalLink size={13} />
          </a>
        )}
      </div>

      {application.coverLetter && (
        <details>
          <summary className="small muted" style={{ cursor: 'pointer' }}>
            View cover letter draft
          </summary>
          <div
            className="code-block"
            style={{
              marginTop: 8,
              fontFamily: 'var(--font-sans)',
              whiteSpace: 'pre-wrap',
            }}
          >
            {application.coverLetter}
          </div>
        </details>
      )}

      <div className="row-between" style={{ paddingTop: 4 }}>
        <div className="row">
          {application.status === 'prepared' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onReviewApprove(application)}
            >
              <CheckCircle2 size={14} />
              Review &amp; Approve
            </button>
          )}

          {application.status === 'approved' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={isSubmitting}
              onClick={() => onSubmit(application)}
            >
              <Send size={14} />
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          )}

          {canUpdateOutcome && (
            <label className="row small" style={{ gap: 6 }}>
              <span className="muted">Track outcome:</span>
              <select
                aria-label="Update application outcome"
                className="select"
                style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                disabled={isUpdating}
                value={
                  application.status === 'submitted' ? '' : application.status
                }
                onChange={(event) => {
                  const next = event.target.value as PostSubmitStatus | ''
                  if (next) {
                    onChangeOutcome(application.applicationId, next)
                  }
                }}
              >
                <option value="" disabled>
                  Select status...
                </option>
                {POST_SUBMIT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <span className="small muted">
          {application.submittedAt
            ? `Submitted ${new Date(application.submittedAt).toLocaleString()}`
            : application.approvedAt
              ? `Approved ${new Date(application.approvedAt).toLocaleString()}`
              : application.preparedAt
                ? `Prepared ${new Date(application.preparedAt).toLocaleString()}`
                : null}
        </span>
      </div>
    </article>
  )
}
