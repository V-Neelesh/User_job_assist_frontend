import { AlertCircle } from 'lucide-react'
import { getErrorMessage, getValidationMessages } from '../../utils/errorParser'

interface ApiErrorAlertProps {
  error: unknown
  fallback?: string
  onDismiss?: () => void
}

export function ApiErrorAlert({
  error,
  fallback,
  onDismiss,
}: ApiErrorAlertProps) {
  if (!error) return null

  const message =
    typeof error === 'string' ? error : getErrorMessage(error, fallback)
  const details = typeof error === 'string' ? [] : getValidationMessages(error)

  return (
    <div className="alert alert-error" role="alert">
      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1 }}>
        <strong>{message}</strong>
        {details.length > 0 && (
          <ul className="alert-list">
            {details.map((item, idx) => (
              <li key={`${item}-${idx}`}>{item}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          Dismiss
        </button>
      )}
    </div>
  )
}
