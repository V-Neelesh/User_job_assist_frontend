import { Gauge, Sparkles } from 'lucide-react'
import type { ResumeAnalysisResult } from '../../api/types'

interface ResumeAnalysisProps {
  analysis: ResumeAnalysisResult | null
  analyzing: boolean
  onAnalyze: () => void
}

export function ResumeAnalysis({
  analysis,
  analyzing,
  onAnalyze,
}: ResumeAnalysisProps) {
  return (
    <div className="card stack-md">
      <div className="row-between">
        <div className="row">
          <Gauge size={18} color="var(--primary)" />
          <div>
            <h2 className="card-title">2. Analyze Fit &amp; Gaps</h2>
            <p className="card-description">
              Evaluate how well your resume matches your career goal.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onAnalyze}
          disabled={analyzing}
        >
          <Sparkles size={15} />
          {analyzing ? 'Analyzing...' : analysis ? 'Re-Analyze' : 'Analyze Resume'}
        </button>
      </div>

      {analysis && (
        <div className="stack-md">
          <div className="row">
            <span className="badge badge-primary" style={{ fontSize: 14, padding: '5px 12px' }}>
              Fit Score: {analysis.fitScore} / 100
            </span>
          </div>

          <div className="grid-2">
            <div className="stack-xs">
              <strong className="small" style={{ color: 'var(--success)' }}>
                Strengths ({analysis.strengths.length})
              </strong>
              {analysis.strengths.length === 0 ? (
                <p className="small muted">No strengths listed.</p>
              ) : (
                <ul style={{ margin: '0 0 0 18px', padding: 0 }} className="small">
                  {analysis.strengths.map((item, idx) => (
                    <li key={`strength-${idx}`}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="stack-xs">
              <strong className="small" style={{ color: 'var(--warning)' }}>
                Gaps to Address ({analysis.gaps.length})
              </strong>
              {analysis.gaps.length === 0 ? (
                <p className="small muted">No gaps identified.</p>
              ) : (
                <ul style={{ margin: '0 0 0 18px', padding: 0 }} className="small">
                  {analysis.gaps.map((item, idx) => (
                    <li key={`gap-${idx}`}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
