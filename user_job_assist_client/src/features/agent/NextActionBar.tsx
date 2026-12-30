import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { AgentNextAction, ConsentType } from '../../api/types'

interface NextActionBarProps {
  nextAction: AgentNextAction
  onGrantConsent: (type: ConsentType) => void
  onFocusInput: () => void
}

export function NextActionBar({
  nextAction,
  onGrantConsent,
  onFocusInput,
}: NextActionBarProps) {
  const navigate = useNavigate()

  if (nextAction === 'grant_consent') {
    return (
      <div className="chip-list" style={{ marginTop: 8 }}>
        <button
          type="button"
          className="chip chip-btn"
          onClick={() => onGrantConsent('job_search')}
        >
          <ShieldCheck size={13} />
          Grant Job Search Consent
        </button>
        <button
          type="button"
          className="chip chip-btn"
          onClick={() => onGrantConsent('auto_apply')}
        >
          <ShieldCheck size={13} />
          Grant Auto-Apply Consent
        </button>
      </div>
    )
  }

  const routeMap: Record<
    Exclude<AgentNextAction, 'grant_consent' | 'ask_user'>,
    { label: string; to: string }
  > = {
    upload_resume: { label: 'Go to Upload Resume', to: '/resume' },
    answer_questions: { label: 'Answer Resume Questions', to: '/resume' },
    review_rewrite: { label: 'Review Grounded Rewrite', to: '/resume' },
    approve_application: {
      label: 'Review & Approve Application',
      to: '/applications',
    },
    ready_for_job_search: { label: 'Open Job Explorer', to: '/jobs' },
  }

  if (nextAction === 'ask_user') {
    return (
      <div className="chip-list" style={{ marginTop: 8 }}>
        <button
          type="button"
          className="chip chip-btn"
          onClick={onFocusInput}
        >
          Reply to Copilot <ArrowRight size={13} />
        </button>
      </div>
    )
  }

  const target = routeMap[nextAction]
  if (!target) return null

  return (
    <div className="chip-list" style={{ marginTop: 8 }}>
      <button
        type="button"
        className="chip chip-btn"
        onClick={() => navigate(target.to)}
      >
        {target.label} <ArrowRight size={13} />
      </button>
    </div>
  )
}
