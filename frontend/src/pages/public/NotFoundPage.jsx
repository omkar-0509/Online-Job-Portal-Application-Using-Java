import { Link } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div className="container py-5 text-center">
      <div className="mx-auto py-5" style={{ maxWidth: 480 }}>
        <div
          className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary"
          style={{ width: 72, height: 72 }}
        >
          <FiCompass size={32} />
        </div>
        <h1 className="display-4 fw-bold mb-2">404</h1>
        <h2 className="h4 fw-bold mb-2">Page Not Found</h2>
        <p className="text-muted mb-4">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/" className="btn btn-primary fw-semibold px-4">
            Go Home
          </Link>
          <Link to="/jobs" className="btn btn-outline-primary fw-semibold px-4">
            Find Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
