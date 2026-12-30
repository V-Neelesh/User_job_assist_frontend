import { ChevronDown, ChevronRight, Terminal } from 'lucide-react'
import { useState } from 'react'
import type { AgentRunDetail, AgentToolStep } from '../../api/types'

interface ToolTraceViewerProps {
  run: AgentRunDetail | null
  steps: AgentToolStep[]
  loadingRun: boolean
}

function formatJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

export function ToolTraceViewer({
  run,
  steps,
  loadingRun,
}: ToolTraceViewerProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0)
  const displaySteps = run?.steps ?? steps

  if (loadingRun) {
    return (
      <div className="trace-panel">
        <p className="muted">Loading stored run trace...</p>
      </div>
    )
  }

  if (displaySteps.length === 0) {
    return null
  }

  return (
    <div className="trace-panel stack-xs">
      <div className="row-between">
        <span className="row" style={{ gap: 6, fontWeight: 600 }}>
          <Terminal size={13} />
          Tool Execution Trace ({displaySteps.length} step
          {displaySteps.length === 1 ? '' : 's'})
        </span>
        {run && (
          <span className="mono muted">
            run: {run.runId.slice(0, 8)} · {run.status}
          </span>
        )}
      </div>

      {displaySteps.map((step, index) => {
        const isOpen = expandedIndex === index
        return (
          <div
            key={`${step.name}-${step.timestamp}-${index}`}
            style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-surface)',
              padding: '7px 10px',
            }}
          >
            <button
              type="button"
              className="row-between"
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                textAlign: 'left',
                color: 'var(--text-primary)',
              }}
              onClick={() => setExpandedIndex(isOpen ? null : index)}
            >
              <span className="row" style={{ gap: 6 }}>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <strong className="mono">{step.name}</strong>
                <span className="badge badge-neutral">{step.status}</span>
              </span>
              <span className="small muted">
                {new Date(step.timestamp).toLocaleTimeString()}
              </span>
            </button>

            {step.detail && (
              <p className="small muted" style={{ marginTop: 4, paddingLeft: 20 }}>
                {step.detail}
              </p>
            )}

            {isOpen && (step.input !== undefined || step.output !== undefined) && (
              <div className="stack-xs" style={{ marginTop: 8, paddingLeft: 20 }}>
                {step.input !== undefined && (
                  <div>
                    <div className="small muted">Input</div>
                    <pre className="code-block" style={{ margin: 0 }}>
                      {formatJson(step.input)}
                    </pre>
                  </div>
                )}
                {step.output !== undefined && (
                  <div>
                    <div className="small muted">Output</div>
                    <pre className="code-block" style={{ margin: 0 }}>
                      {formatJson(step.output)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
