import { Wand2 } from 'lucide-react'
import type { ResumeDetail, ResumeRewriteResponse } from '../../api/types'
import { ParsedResumeCard } from './ParsedResumeCard'

interface RewriteReviewProps {
  previousResume: ResumeDetail | null
  currentResume: ResumeDetail | null
  rewriteResult: ResumeRewriteResponse | null
  rewriting: boolean
  onRewrite: () => void
}

export function RewriteReview({
  previousResume,
  currentResume,
  rewriteResult,
  rewriting,
  onRewrite,
}: RewriteReviewProps) {
  return (
    <div className="card stack-md">
      <div className="row-between">
        <div className="row">
          <Wand2 size={18} color="var(--primary)" />
          <div>
            <h2 className="card-title">4. Grounded Rewrite &amp; Comparison</h2>
            <p className="card-description">
              Rewrites your resume using only your uploaded document and saved
              answers.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onRewrite}
          disabled={rewriting}
        >
          <Wand2 size={15} />
          {rewriting ? 'Rewriting...' : 'Generate Grounded Rewrite'}
        </button>
      </div>

      {rewriteResult && (
        <div className="alert alert-info stack-xs" style={{ flexDirection: 'column' }}>
          <strong>
            New version created (ID:{' '}
            <span className="mono">{rewriteResult.newResumeId}</span>)
          </strong>
          {rewriteResult.changesSummary.length > 0 && (
            <ul className="alert-list">
              {rewriteResult.changesSummary.map((change, idx) => (
                <li key={`change-${idx}`}>{change}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {previousResume && currentResume && previousResume.resumeId !== currentResume.resumeId ? (
        <div className="grid-2">
          <ParsedResumeCard
            title="Previous Version"
            resumeId={previousResume.resumeId}
            version={previousResume.version}
            source={previousResume.source}
            parsed={previousResume.parsed}
          />
          <ParsedResumeCard
            title="Rewritten Version"
            resumeId={currentResume.resumeId}
            version={currentResume.version}
            source={currentResume.source}
            parsed={currentResume.parsed}
          />
        </div>
      ) : currentResume ? (
        <ParsedResumeCard
          title="Current Resume Content"
          resumeId={currentResume.resumeId}
          version={currentResume.version}
          source={currentResume.source}
          parsed={currentResume.parsed}
        />
      ) : null}
    </div>
  )
}
