import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckSquare, ExternalLink } from 'lucide-react'
import {
  getApplications,
  submitApplication,
  updateApplicationStatus,
} from '../../api/applications.api'
import type {
  ApplicationRecord,
  ApplicationStatus,
  ConsentType,
  PostSubmitStatus,
  SubmitApplicationResponse,
} from '../../api/types'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { ConsentModal } from '../../components/ui/ConsentModal'
import { ApiClientError } from '../../utils/errorParser'
import { ApplicationCard } from './ApplicationCard'
import { ApproveApplicationModal } from './ApproveApplicationModal'

const STATUS_TABS: Array<{ value: ApplicationStatus | ''; label: string }> = [
  { value: '', label: 'All' },
  { value: 'prepared', label: 'Prepared' },
  { value: 'approved', label: 'Approved' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

const PAGE_LIMIT = 20

export function ApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)

  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [approveTarget, setApproveTarget] = useState<ApplicationRecord | null>(
    null,
  )
  const [submitReceipt, setSubmitReceipt] =
    useState<SubmitApplicationResponse | null>(null)

  const [consentPromptType, setConsentPromptType] =
    useState<ConsentType | null>(null)
  const [pendingConsentRetry, setPendingConsentRetry] = useState<
    (() => void) | null
  >(null)

  const loadApplications = useCallback(
    async (status: ApplicationStatus | '', targetPage: number) => {
      setLoading(true)
      try {
        const data = await getApplications({
          status,
          page: targetPage,
          limit: PAGE_LIMIT,
        })
        setApplications(data.applications)
        setTotal(data.total)
        setPage(data.page)
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    let cancelled = false
    async function fetchApplications() {
      try {
        const data = await getApplications({
          status: statusFilter,
          page,
          limit: PAGE_LIMIT,
        })
        if (cancelled) return
        setApplications(data.applications)
        setTotal(data.total)
        setPage(data.page)
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void fetchApplications()
    return () => {
      cancelled = true
    }
  }, [page, statusFilter])

  async function handleSubmit(application: ApplicationRecord) {
    setSubmittingId(application.applicationId)
    setError(null)
    setSubmitReceipt(null)
    try {
      const receipt = await submitApplication(application.applicationId)
      setSubmitReceipt(receipt)
      await loadApplications(statusFilter, page)
    } catch (err) {
      if (err instanceof ApiClientError && err.isApprovalRequired) {
        setApproveTarget(application)
        return
      }
      if (err instanceof ApiClientError && err.isConsentRequired) {
        setConsentPromptType(err.consentType || 'auto_apply')
        setPendingConsentRetry(() => () => {
          void handleSubmit(application)
        })
        return
      }
      setError(err)
    } finally {
      setSubmittingId(null)
    }
  }

  async function handleChangeOutcome(
    applicationId: string,
    nextStatus: PostSubmitStatus,
  ) {
    setUpdatingId(applicationId)
    setError(null)
    try {
      await updateApplicationStatus(applicationId, nextStatus)
      await loadApplications(statusFilter, page)
    } catch (err) {
      setError(err)
    } finally {
      setUpdatingId(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT))

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Applications Tracker</h1>
          <p className="page-subtitle">
            Human-in-the-loop workflow: review &amp; approve drafts before
            submitting, then track outcomes.
          </p>
        </div>
        <Link to="/jobs" className="btn btn-secondary">
          Browse Matched Jobs
        </Link>
      </div>

      <div className="chip-list">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value
          return (
            <button
              key={tab.value || 'all'}
              type="button"
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setStatusFilter(tab.value)
                setPage(1)
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <ApiErrorAlert error={error} onDismiss={() => setError(null)} />

      {submitReceipt && (
        <div className="alert alert-success row-between">
          <div>
            <strong>Application submitted</strong> (mode: {submitReceipt.mode})
            {submitReceipt.emailSent !== undefined
              ? ` · Email sent: ${submitReceipt.emailSent ? 'Yes' : 'No'}`
              : ''}
          </div>
          {submitReceipt.mode === 'link' && submitReceipt.applyUrl && (
            <a
              href={submitReceipt.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              Open Application Link <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}

      {loading ? (
        <div className="card">
          <p className="small muted">Loading applications...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <CheckSquare size={24} color="var(--text-muted)" />
          <strong>No applications in this view</strong>
          <p className="small muted">
            Head to Job Explorer to tailor a cover letter and prepare an
            application draft.
          </p>
          <Link to="/jobs" className="btn btn-primary btn-sm">
            Go to Job Explorer
          </Link>
        </div>
      ) : (
        <div className="stack-sm">
          {applications.map((app) => (
            <ApplicationCard
              key={app.applicationId}
              application={app}
              submittingId={submittingId}
              updatingId={updatingId}
              onReviewApprove={(target) => setApproveTarget(target)}
              onSubmit={(target) => void handleSubmit(target)}
              onChangeOutcome={(id, next) => void handleChangeOutcome(id, next)}
            />
          ))}

          {totalPages > 1 && (
            <div className="row-between" style={{ paddingTop: 8 }}>
              <span className="small muted">
                Page {page} of {totalPages} ({total} total)
              </span>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ApproveApplicationModal
        application={approveTarget}
        onClose={() => setApproveTarget(null)}
        onApproved={() => {
          setApproveTarget(null)
          void loadApplications(statusFilter, page)
        }}
      />

      <ConsentModal
        open={Boolean(consentPromptType)}
        consentType={consentPromptType}
        onClose={() => {
          setConsentPromptType(null)
          setPendingConsentRetry(null)
        }}
        onGranted={() => {
          const retry = pendingConsentRetry
          setConsentPromptType(null)
          setPendingConsentRetry(null)
          retry?.()
        }}
      />
    </div>
  )
}
