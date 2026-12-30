import type { ParsedResume } from '../../api/types'

interface ParsedResumeCardProps {
  title: string
  resumeId: string
  version?: number
  source?: string
  parsed: ParsedResume
}

function ResumeSectionList({
  label,
  items,
}: {
  label: string
  items: string[]
}) {
  return (
    <div className="stack-xs">
      <strong className="small">{label}</strong>
      {items.length === 0 ? (
        <p className="small muted">None extracted</p>
      ) : (
        <ul style={{ margin: '0 0 0 18px', padding: 0 }} className="small">
          {items.map((item, idx) => (
            <li key={`${label}-${idx}`}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ParsedResumeCard({
  title,
  resumeId,
  version,
  source,
  parsed,
}: ParsedResumeCardProps) {
  return (
    <div className="card stack-md">
      <div className="row-between">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="small muted">
            ID: <span className="mono">{resumeId}</span>
            {version !== undefined ? ` · v${version}` : ''}
            {source ? ` · ${source}` : ''}
          </p>
        </div>
        {parsed.name && <span className="badge badge-primary">{parsed.name}</span>}
      </div>

      <div className="stack-xs">
        <strong className="small">Skills ({parsed.skills.length})</strong>
        {parsed.skills.length === 0 ? (
          <p className="small muted">No skills extracted</p>
        ) : (
          <div className="chip-list">
            {parsed.skills.map((skill, idx) => (
              <span key={`${skill}-${idx}`} className="chip">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <ResumeSectionList label="Experience" items={parsed.experience} />
      <ResumeSectionList label="Projects" items={parsed.projects} />
      <ResumeSectionList label="Education" items={parsed.education} />
    </div>
  )
}
