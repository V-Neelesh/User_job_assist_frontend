import type { ApplicationStatus } from '../../api/types'

const STATUS_CLASS: Record<ApplicationStatus, string> = {
  prepared: 'badge-warning',
  approved: 'badge-info',
  submitted: 'badge-primary',
  interview: 'badge-success',
  offer: 'badge-success',
  rejected: 'badge-danger',
  withdrawn: 'badge-neutral',
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`badge ${STATUS_CLASS[status] ?? 'badge-neutral'}`}>
      {status}
    </span>
  )
}
