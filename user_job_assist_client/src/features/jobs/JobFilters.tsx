import { useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import type { JobSearchInput } from '../../api/types'

interface JobFiltersProps {
  searching: boolean
  minScore: number
  onMinScoreChange: (minScore: number) => void
  onSearch: (input: JobSearchInput) => void
}

export function JobFilters({
  searching,
  minScore,
  onMinScoreChange,
  onSearch,
}: JobFiltersProps) {
  const [keywordsText, setKeywordsText] = useState('')
  const [location, setLocation] = useState('')
  const [remoteOnly, setRemoteOnly] = useState(false)
  const [limit, setLimit] = useState(20)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const keywords = keywordsText
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)

    const payload: JobSearchInput = {
      limit,
      remoteOnly,
    }
    if (keywords.length > 0) payload.keywords = keywords
    if (location.trim()) payload.location = location.trim()

    onSearch(payload)
  }

  return (
    <form className="card stack-md" onSubmit={handleSubmit}>
      <div className="grid-3">
        <div className="field">
          <label htmlFor="job-keywords" className="field-label">
            Keywords (comma-separated)
          </label>
          <input
            id="job-keywords"
            type="text"
            className="input"
            value={keywordsText}
            onChange={(event) => setKeywordsText(event.target.value)}
            placeholder="e.g. React, TypeScript, Frontend"
          />
        </div>

        <div className="field">
          <label htmlFor="job-location" className="field-label">
            Location
          </label>
          <input
            id="job-location"
            type="text"
            className="input"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Remote, Austin"
          />
        </div>

        <div className="field">
          <label htmlFor="job-limit" className="field-label">
            Search Limit (1-50)
          </label>
          <input
            id="job-limit"
            type="number"
            min={1}
            max={50}
            className="input"
            value={limit}
            onChange={(event) =>
              setLimit(Math.min(50, Math.max(1, Number(event.target.value) || 20)))
            }
          />
        </div>
      </div>

      <div className="row-between">
        <div className="row">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(event) => setRemoteOnly(event.target.checked)}
            />
            Remote only
          </label>

          <label className="row small" style={{ gap: 6 }}>
            <span className="muted">Min Match Score:</span>
            <input
              type="number"
              min={0}
              max={100}
              className="input"
              style={{ width: 82, padding: '5px 8px' }}
              value={minScore}
              onChange={(event) =>
                onMinScoreChange(
                  Math.min(100, Math.max(0, Number(event.target.value) || 0)),
                )
              }
            />
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={searching}>
          <Search size={15} />
          {searching ? 'Searching Jobs...' : 'Search & Score Jobs'}
        </button>
      </div>
    </form>
  )
}
