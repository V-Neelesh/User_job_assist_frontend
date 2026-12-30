import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, ShieldAlert } from 'lucide-react'
import { prepareApplication } from '../../api/applications.api'
import { getConsents } from '../../api/consent.api'
import { getJobDetail, getJobMatches, searchJobs } from '../../api/jobs.api'
import type {
  ConsentState,
  ConsentType,
  JobSearchInput,
  MatchedJob,
} from '../../api/types'
import { useAuth } from '../../app/authContext'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { ConsentModal } from '../../components/ui/ConsentModal'
import { Modal } from '../../components/ui/Modal'
import { ApiClientError } from '../../utils/errorParser'
import { JobCard } from './JobCard'
import { JobFilters } from './JobFilters'
import { TailorModal } from './TailorModal'

const PAGE_LIMIT = 20

export function JobExplorerPage() {
  const { activeResumeId } = useAuth()
  const navigate = useNavigate()

  const [consents, setConsents] = useState<ConsentState | null>(null)
  const [jobs, setJobs] = useState<MatchedJob[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [minScore, setMinScore] = useState(0)
  const [searchSummary, setSearchSummary] = useState<string | null>(null)

  const [loadingMatches, setLoadingMatches] = useState(true)
  const [searching, setSearching] = useState(false)
  const [preparingJobId, setPreparingJobId] = useState<string | null>(null)
  const [error, setError] = useState<unknown>(null)

  const [detailJob, setDetailJob] = useState<MatchedJob | null>(null)
  const [tailorTarget, setTailorTarget] = useState<MatchedJob | null>(null)
  const [consentPromptType, setConsentPromptType] =
    useState<ConsentType | null>(null)
  const [pendingConsentRetry, setPendingConsentRetry] = useState<
    (() => void) | null
  >(null)

  const reloadConsents = useCallback(async () => {
    try {
      const data = await getConsents()
      setConsents(data)
    } catch {
      // Errors handled via primary calls
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function fetchConsents() {
      try {
        const data = await getConsents()
        if (!cancelled) setConsents(data)
      } catch {
        // Errors handled via primary calls
      }
    }
    void fetchConsents()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function fetchMatches() {
      try {
        const data = await getJobMatches({
          page,
          limit: PAGE_LIMIT,
          minScore,
        })
        if (cancelled) return
        setJobs(data.jobs)
        setTotal(data.total)
        setPage(data.page)
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setLoadingMatches(false)
      }
    }
    void fetchMatches()
    return () => {
      cancelled = true
    }
  }, [page, minScore])

  function promptConsent(type: ConsentType, retry?: () => void) {
    setConsentPromptType(type)
    setPendingConsentRetry(() => retry ?? null)
  }

  async function handleSearch(input: JobSearchInput) {
    setSearching(true)
    setError(null)
    setSearchSummary(null)
    try {
      const res = await searchJobs(input)
      setJobs(res.jobs)
      setTotal(res.jobs.length)
      setPage(1)
      setSearchSummary(
        `Found ${res.found} matching jobs and saved ${res.saved} to your workspace.`,
      )
    } catch (err) {
      if (err instanceof ApiClientError && err.isConsentRequired) {
        promptConsent(err.consentType || 'job_search', () => {
          void handleSearch(input)
        })
        return
      }
      setError(err)
    } finally {
      setSearching(false)
    }
  }

  async function handleViewDetails(job: MatchedJob) {
    setDetailJob(job)
    try {
      const res = await getJobDetail(job.jobId)
      setDetailJob(res.job)
    } catch {
      // Keep card snapshot if refresh fails
    }
  }

  async function handlePrepareApplication(job: MatchedJob) {
    setPreparingJobId(job.jobId)
    setError(null)
    try {
      await prepareApplication({
        jobId: job.jobId,
        resumeId: activeResumeId ?? undefined,
      })
      navigate('/applications')
    } catch (err) {
      if (err instanceof ApiClientError && err.isConsentRequired) {
        promptConsent(err.consentType || 'auto_apply', () => {
          void handlePrepareApplication(job)
        })
        return
      }
      setError(err)
    } finally {
      setPreparingJobId(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT))

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Explorer</h1>
          <p className="page-subtitle">
            Search jobs, inspect skill match scores, tailor cover letters, and
            prepare application drafts.
          </p>
        </div>
      </div>

      {consents && !consents.job_search.granted && (
        <div className="alert alert-warning row-between">
          <span className="row">
            <ShieldAlert size={17} />
            Job search permission (<code>job_search</code>) is currently off.
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => promptConsent('job_search')}
          >
            Grant Job Search Permission
          </button>
        </div>
      )}

      <ApiErrorAlert error={error} onDismiss={() => setError(null)} />

      {searchSummary && (
        <div className="alert alert-success">{searchSummary}</div>
      )}

      <JobFilters
        searching={searching}
        minScore={minScore}
        onMinScoreChange={(score) => {
          setMinScore(score)
          setPage(1)
        }}
        onSearch={(input) => void handleSearch(input)}
      />

      {loadingMatches ? (
        <div className="card">
          <p className="small muted">Loading matched jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={24} color="var(--text-muted)" />
          <strong>No matched jobs found yet</strong>
          <p className="small muted">
            Run a search above (or lower the minimum match score) to discover
            and score roles.
          </p>
        </div>
      ) : (
        <div className="stack-sm">
          {jobs.map((job) => (
            <JobCard
              key={job.jobId}
              job={job}
              preparingJobId={preparingJobId}
              onViewDetails={(j) => void handleViewDetails(j)}
              onTailor={(j) => setTailorTarget(j)}
              onPrepare={(j) => void handlePrepareApplication(j)}
            />
          ))}

          {totalPages > 1 && (
            <div className="row-between" style={{ paddingTop: 8 }}>
              <span className="small muted">
                Page {page} of {totalPages} ({total} total matches)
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

      <Modal
        open={Boolean(detailJob)}
        large
        title={detailJob?.title ?? 'Job Details'}
        subtitle={
          detailJob
            ? `${detailJob.company} · ${detailJob.location} · ${detailJob.matchScore}% match`
            : undefined
        }
        onClose={() => setDetailJob(null)}
      >
        {detailJob && (
          <div className="stack-md">
            <div className="chip-list">
              {detailJob.skills.map((skill) => (
                <span key={`detail-${skill}`} className="chip">
                  {skill}
                </span>
              ))}
            </div>
            <div
              className="code-block"
              style={{ fontFamily: 'var(--font-sans)', whiteSpace: 'pre-wrap' }}
            >
              {detailJob.description}
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const target = detailJob
                  setDetailJob(null)
                  setTailorTarget(target)
                }}
              >
                Tailor &amp; Cover Letter
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const target = detailJob
                  setDetailJob(null)
                  void handlePrepareApplication(target)
                }}
              >
                Prepare Application
              </button>
            </div>
          </div>
        )}
      </Modal>

      <TailorModal
        job={tailorTarget}
        activeResumeId={activeResumeId}
        onClose={() => setTailorTarget(null)}
        onConsentRequired={(retry) => promptConsent('auto_apply', retry)}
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
          void reloadConsents()
          retry?.()
        }}
      />
    </div>
  )
}
