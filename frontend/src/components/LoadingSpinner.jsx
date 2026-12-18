export default function LoadingSpinner({ text = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center gap-2 py-5 ${
        fullHeight ? 'min-vh-50' : ''
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="spinner-border text-primary" role="presentation" />
      <span className="text-muted small fw-medium">{text}</span>
    </div>
  );
}
