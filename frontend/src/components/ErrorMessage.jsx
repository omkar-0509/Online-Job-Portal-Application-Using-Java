import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';

export default function ErrorMessage({
  title = 'Something went wrong',
  message = 'Unable to load the requested data.',
  onRetry,
}) {
  if (!message) return null;

  return (
    <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 rounded-3 shadow-sm" role="alert">
      <div className="d-flex align-items-start gap-2">
        <FiAlertTriangle className="mt-1 flex-shrink-0" size={18} />
        <div>
          <div className="fw-semibold">{title}</div>
          <div className="small">{message}</div>
        </div>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 flex-shrink-0" onClick={onRetry}>
          <FiRefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
