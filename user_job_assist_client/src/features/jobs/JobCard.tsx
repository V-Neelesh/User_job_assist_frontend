import { ExternalLink, FileCheck2, Sparkles } from 'lucide-react'
import type { MatchedJob } from '../../api/types'

interface JobCardProps {
  job: MatchedJob
  preparingJobId: string | null
  onViewDetails: (job: MatchedJob) => void
  onTailor: (job: MatchedJob) => void
  onPrepare: (job: MatchedJob) => void
}

function getScoreBadgeClass(score: number): string {
  if (score >= 75) return 'badge-success'
  if (score >= 50) return 'badge-primary'
  return 'badge-warning'
}

export function JobCard({
  job,
  preparingJobId,
  onViewDetails,
  onTailor,
  onPrepare,
}: JobCardProps) {
  const isPreparing = preparingJobId === job.jobId

  return (
    <article className="card stack-sm">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="stack-xs">
          <div className="row">
            <h3 className="card-title">{job.title}</h3>
            <span className={`badge ${getScoreBadgeClass(job.matchScore)}`}>
              {job.matchScore}% Match
            </span>
          </div>
          <p className="small muted">
            <strong>{job.company}</strong> · {job.location}
            {job.remote ? ' (Remote)' : ''} · {job.jobType} ·{' '}
            {job.experienceLevel}
            {job.salaryMin ? ` · Min $${job.salaryMin.toLocaleString()}` : ''}
          </p>
        </div>

        <span className="badge badge-neutral">{job.source}</span>
      </div>

      {job.matchedSkills.length > 0 && (
        <div className="chip-list">
          {job.matchedSkills.map((skill) => (
            <span
              key={`${job.jobId}-${skill}`}
              className="chip"
              style={{
                background: 'var(--success-soft)',
                borderColor: 'var(--success-border)',
                color: 'var(--success)',
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {job.reasons.length > 0 && (
        <ul style={{ margin: '0 0 0 18px', padding: 0 }} className="small muted">
          {job.reasons.slice(0, 3).map((reason, idx) => (
            <li key={`${job.jobId}-reason-${idx}`}>{reason}</li>
          ))}
        </ul>
      )}

      <div className="row-between" style={{ paddingTop: 4 }}>
        <div className="row">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onViewDetails(job)}
          >
            Details
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onTailor(job)}
          >
            <Sparkles size={14} />
            Tailor &amp; Cover Letter
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={isPreparing}
            onClick={() => onPrepare(job)}
          >
            <FileCheck2 size={14} />
            {isPreparing ? 'Preparing...' : 'Prepare Application'}
          </button>
        </div>

        {job.applyUrl && (
          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="row small"
            style={{ gap: 4 }}
          >
            Listing <ExternalLink size={13} />
          </a>
        )}
      </div>
    </article>
  )
}
