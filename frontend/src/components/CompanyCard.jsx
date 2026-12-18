import { Link } from 'react-router-dom';
import { FiCheckCircle, FiGlobe, FiMapPin, FiUsers } from 'react-icons/fi';

export default function CompanyCard({ company }) {
  return (
    <div className="cb-card cb-card-hover p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
          <div
            className="rounded-3 bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center"
            style={{ width: 46, height: 46, fontSize: '1.1rem' }}
          >
            {(company.companyName || 'C').charAt(0).toUpperCase()}
          </div>
          {company.verified && (
            <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill d-inline-flex align-items-center gap-1">
              <FiCheckCircle size={12} /> Verified
            </span>
          )}
        </div>

        <h6 className="fw-bold mb-1">{company.companyName}</h6>
        <div className="small text-primary fw-medium mb-2">{company.industry || 'Technology & Services'}</div>

        <p className="text-muted small mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {company.description || 'Hiring skilled professionals across engineering, product, and operations.'}
        </p>
      </div>

      <div className="pt-2 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
        <span className="d-inline-flex align-items-center gap-1">
          <FiMapPin size={13} /> {company.location || 'Multiple Locations'}
        </span>
        {company.companySize && (
          <span className="d-inline-flex align-items-center gap-1">
            <FiUsers size={13} /> {company.companySize}
          </span>
        )}
        <Link to={`/jobs?keyword=${encodeURIComponent(company.companyName || '')}`} className="text-primary fw-semibold d-inline-flex align-items-center gap-1">
          <FiGlobe size={13} /> View Jobs
        </Link>
      </div>
    </div>
  );
}
