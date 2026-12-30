import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  title: string
  subtitle?: string
  large?: boolean
  onClose: () => void
  children: ReactNode
}

export function Modal({
  open,
  title,
  subtitle,
  large = false,
  onClose,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className={`modal-panel ${large ? 'modal-panel-lg' : ''}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="card-header">
          <div>
            <h2 id="modal-title" className="card-title">
              {title}
            </h2>
            {subtitle && <p className="card-description">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
