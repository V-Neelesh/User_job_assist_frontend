import { useState } from 'react'
import { Download, History } from 'lucide-react'
import { downloadResumeFile } from '../../api/resume.api'
import type { ResumeVersion } from '../../api/types'
import { triggerBlobDownload } from '../../utils/downloadBlob'

interface VersionHistoryProps {
  versions: ResumeVersion[]
  activeResumeId: string | null
  onSelectVersion: (resumeId: string) => void
  onError: (err: unknown) => void
}

export function VersionHistory({
  versions,
  activeResumeId,
  onSelectVersion,
  onError,
}: VersionHistoryProps) {
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null)

  async function handleDownload(resumeId: string, format: 'pdf' | 'docx') {
    const key = `${resumeId}-${format}`
    setDownloadingKey(key)
    try {
      const { blob, filename } = await downloadResumeFile(resumeId, format)
      triggerBlobDownload(blob, filename)
    } catch (err) {
      onError(err)
    } finally {
      setDownloadingKey(null)
    }
  }

  return (
    <div className="card stack-md">
      <div className="row">
        <History size={18} color="var(--primary)" />
        <div>
          <h2 className="card-title">5. Version History &amp; Downloads</h2>
          <p className="card-description">
            Inspect any version or download it as an authenticated PDF or DOCX.
          </p>
        </div>
      </div>

      {versions.length === 0 ? (
        <p className="small muted">No resume versions available yet.</p>
      ) : (
        <div className="stack-sm">
          {versions.map((ver) => {
            const isActive = ver.resumeId === activeResumeId
            return (
              <div
                key={ver.resumeId}
                className="card row-between"
                style={{
                  padding: '12px 14px',
                  borderColor: isActive ? 'var(--primary)' : undefined,
                  background: isActive ? 'var(--primary-soft)' : undefined,
                }}
              >
                <div className="stack-xs">
                  <div className="row">
                    <strong>Version {ver.version}</strong>
                    <span className="badge badge-neutral">{ver.source}</span>
                    {ver.fitScore !== undefined && ver.fitScore !== null && (
                      <span className="badge badge-primary">
                        Fit {ver.fitScore}/100
                      </span>
                    )}
                    {isActive && (
                      <span className="badge badge-success">Active</span>
                    )}
                  </div>
                  <span className="small muted">
                    ID: <span className="mono">{ver.resumeId}</span> ·{' '}
                    {new Date(ver.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="row">
                  {!isActive && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onSelectVersion(ver.resumeId)}
                    >
                      Load
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={downloadingKey === `${ver.resumeId}-pdf`}
                    onClick={() => void handleDownload(ver.resumeId, 'pdf')}
                  >
                    <Download size={14} />
                    {downloadingKey === `${ver.resumeId}-pdf`
                      ? 'Downloading...'
                      : 'PDF'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={downloadingKey === `${ver.resumeId}-docx`}
                    onClick={() => void handleDownload(ver.resumeId, 'docx')}
                  >
                    <Download size={14} />
                    {downloadingKey === `${ver.resumeId}-docx`
                      ? 'Downloading...'
                      : 'DOCX'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
