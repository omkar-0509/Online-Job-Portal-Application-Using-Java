import { FiAlertCircle, FiX } from 'react-icons/fi';

export default function ConfirmationModal({
  show,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-0 pb-1">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <FiAlertCircle className={`text-${confirmVariant}`} />
              {title}
            </h5>
            <button type="button" className="btn btn-link text-muted p-1" onClick={onCancel} aria-label="Close">
              <FiX size={20} />
            </button>
          </div>
          <div className="modal-body text-secondary pt-2">{message}</div>
          <div className="modal-footer border-0 pt-0">
            <button type="button" className="btn btn-light" onClick={onCancel} disabled={loading}>
              {cancelText}
            </button>
            <button type="button" className={`btn btn-${confirmVariant}`} onClick={onConfirm} disabled={loading}>
              {loading ? 'Processing...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
