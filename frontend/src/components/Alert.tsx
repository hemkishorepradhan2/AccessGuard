interface AlertProps {
  type?: 'success' | 'error' | 'warning' | 'info'
  message: string
  onClose?: () => void
  dismissible?: boolean
}

export default function Alert({ 
  type = 'info', 
  message, 
  onClose,
  dismissible = true 
}: AlertProps) {
  const alertClass = `alert alert-${type}`
  const icon = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  }[type]

  return (
    <div className={alertClass}>
      <span className="alert-icon">{icon}</span>
      <span className="alert-message">{message}</span>
      {dismissible && onClose && (
        <button 
          className="alert-close" 
          onClick={onClose}
          aria-label="Close alert"
        >
          ×
        </button>
      )}
    </div>
  )
}
