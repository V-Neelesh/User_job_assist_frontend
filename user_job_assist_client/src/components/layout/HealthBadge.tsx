import { useCallback, useEffect, useState } from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import { getHealth } from '../../api/health.api'
import type { HealthResponse } from '../../api/types'

export function HealthBadge() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [offline, setOffline] = useState(false)
  const [loading, setLoading] = useState(true)

  const handleRefresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getHealth()
      setHealth(data)
      setOffline(false)
    } catch {
      setOffline(true)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch once on mount instead of polling to stay well under the 100 req/15m limit.
  useEffect(() => {
    const controller = new AbortController()
    async function runInitialCheck() {
      try {
        const data = await getHealth(controller.signal)
        setHealth(data)
        setOffline(false)
      } catch (error) {
        if (error instanceof Error && error.message === 'Request was cancelled.') {
          return
        }
        setOffline(true)
      } finally {
        setLoading(false)
      }
    }
    void runInitialCheck()
    return () => controller.abort()
  }, [])

  return (
    <div
      className="card"
      style={{ padding: '10px 12px', background: 'var(--bg-subtle)' }}
    >
      <div className="row-between" style={{ marginBottom: 4 }}>
        <span className="row small" style={{ gap: 6, fontWeight: 600 }}>
          <Activity
            size={14}
            color={offline ? 'var(--danger)' : 'var(--success)'}
          />
          API {offline ? 'Offline' : health?.status ?? '...'}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ padding: '2px 5px' }}
          onClick={() => void handleRefresh()}
          disabled={loading}
          title="Refresh backend health"
          aria-label="Refresh backend health"
        >
          <RefreshCw size={12} />
        </button>
      </div>
      {health && !offline ? (
        <div className="small muted" style={{ fontSize: 11 }}>
          DB: {health.database} · LLM: {health.llm}
        </div>
      ) : offline ? (
        <div className="small" style={{ fontSize: 11, color: 'var(--danger)' }}>
          Backend unreachable
        </div>
      ) : null}
    </div>
  )
}
