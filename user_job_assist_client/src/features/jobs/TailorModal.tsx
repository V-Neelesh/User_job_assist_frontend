import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileCheck2, Sparkles } from 'lucide-react'
import { prepareApplication } from '../../api/applications.api'
import { tailorJob } from '../../api/jobs.api'
import type { MatchedJob, TailorJobResponse } from '../../api/types'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { Modal } from '../../components/ui/Modal'
import { ApiClientError } from '../../utils/errorParser'

interface TailorModalProps {
  job: MatchedJob | null
  activeResumeId: string | null
  onClose: () => void
  onConsentRequired: (retry: () => void) => void
}

function TailorModalContent({
  job,
  activeResumeId,
  onClose,
  onConsentRequired,
}: {
  job: MatchedJob
  activeResumeId: string | null
  onClose: () => void
  onConsentRequired: (retry: () => void) => void
}) {
  const navigate = useNavigate()
  const [tailoring, setTailoring] = useState(true)
  const [result, setResult] = useState<TailorJobResponse | null>(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [preparing, setPreparing] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    let cancelled = false
    async function runTailor() {
      try {
        const data = await tailorJob(job.jobId, activeResumeId ?? undefined)
        if (cancelled) return
        setResult(data)
        setCoverLetter(data.coverLetter)
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setTailoring(false)
      }
    }

    void runTailor()
    return () => {
      cancelled = true
    }
  }, [activeResumeId, job.jobId])

  async function handlePrepareDraft() {
    setPreparing(true)
    setError(null)
    try {
      await prepareApplication({
        jobId: job.jobId,
        resumeId: result?.tailoredResumeId || activeResumeId || undefined,
        coverLetter: coverLetter.trim() || undefined,
      })
      onClose()
      navigate('/applications')
    } catch (err) {
      if (err instanceof ApiClientError && err.isConsentRequired) {
        onConsentRequired(() => {
          void handlePrepareDraft()
        })
        return
      }
      setError(err)
    } finally {
      setPreparing(false)
    }
  }

  return (
    <div className="stack-md">
      <ApiErrorAlert error={error} />

      {tailoring && (
        <p className="small muted">
          Tailoring resume highlights and generating cover letter...
        </p>
      )}

      {result && (
        <>
          <div className="grid-2">
            <div className="stack-xs">
              <strong className="small" style={{ color: 'var(--success)' }}>
                Matched Skills ({result.matchedSkills.length})
              </strong>
              <div className="chip-list">
                {result.matchedSkills.map((s) => (
                  <span key={`match-${s}`} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="stack-xs">
              <strong className="small" style={{ color: 'var(--warning)' }}>
                Missing Skills ({result.missingSkills.length})
              </strong>
              <div className="chip-list">
                {result.missingSkills.length === 0 ? (
                  <span className="small muted">None flagged</span>
                ) : (
                  result.missingSkills.map((s) => (
                    <span key={`miss-${s}`} className="chip">
                      {s}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {result.tailoredResumeId && (
            <p className="small muted">
              Tailored Resume ID:{' '}
              <span className="mono">{result.tailoredResumeId}</span>
            </p>
          )}

          <div className="field">
            <label htmlFor="tailored-cover-letter" className="field-label">
              Tailored Cover Letter (editable before preparing draft)
            </label>
            <textarea
              id="tailored-cover-letter"
              className="textarea"
              style={{ minHeight: 200 }}
              value={coverLetter}
              onChange={(event) => setCoverLetter(event.target.value)}
            />
          </div>

          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                setTailoring(true)
                setError(null)
                try {
                  const fresh = await tailorJob(
                    job.jobId,
                    activeResumeId ?? undefined,
                  )
                  setResult(fresh)
                  setCoverLetter(fresh.coverLetter)
                } catch (err) {
                  setError(err)
                } finally {
                  setTailoring(false)
                }
              }}
              disabled={tailoring || preparing}
            >
              <Sparkles size={14} />
              Regenerate
            </button>

            <div className="row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={preparing}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void handlePrepareDraft()}
                disabled={preparing}
              >
                <FileCheck2 size={14} />
                {preparing ? 'Preparing Draft...' : 'Prepare Application Draft'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function TailorModal({
  job,
  activeResumeId,
  onClose,
  onConsentRequired,
}: TailorModalProps) {
  return (
    <Modal
      open={Boolean(job)}
      large
      title={job ? `Tailor for ${job.title}` : 'Tailor Application'}
      subtitle={job ? `${job.company} · ${job.location}` : undefined}
      onClose={onClose}
    >
      {job && (
        <TailorModalContent
          key={job.jobId}
          job={job}
          activeResumeId={activeResumeId}
          onClose={onClose}
          onConsentRequired={onConsentRequired}
        />
      )}
    </Modal>
  )
}
