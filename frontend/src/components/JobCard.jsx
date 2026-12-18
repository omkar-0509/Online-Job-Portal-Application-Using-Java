import { Link } from 'react-router-dom';
import { FiBookmark, FiBriefcase, FiCheckCircle, FiClock, FiDollarSign, FiMapPin } from 'react-icons/fi';
import { formatDate, formatEnumLabel, formatSalaryRange } from '../utils/constants';
import StatusBadge from './StatusBadge';

export default function JobCard({
  job,
  detailPathPrefix = '/jobs',
  onSaveToggle,
  isSaved = false,
  saving = false,
  showStatus = false,
}) {
  const skills = (job.skillsRequired || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div className="cb-card cb-card-hover p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <span className="small fw-semibold text-primary d-inline-flex align-items-center gap-1">
                {job.companyName || 'Verified Employer'}
                {job.companyVerified && <FiCheckCircle size={13} className="text-success" title="Verified Company" />}
              </span>
              {showStatus && <StatusBadge status={job.status} />}
            </div>
            <h5 className="fw-bold mb-1">
              <Link to={`${detailPathPrefix}/${job.id}`} className="text-dark stretched-link">
                {job.title}
              </Link>
            </h5>
          </div>

          {onSaveToggle && (
            <button
              type="button"
              className={`btn btn-sm position-relative z-2 ${
                isSaved ? 'btn-primary' : 'btn-outline-secondary'
              }`}
              onClick={() => onSaveToggle(job)}
              disabled={saving}
              aria-label={isSaved ? 'Remove saved job' : 'Save job'}
              title={isSaved ? 'Saved' : 'Save job'}
            >
              <FiBookmark size={15} />
            </button>
          )}
        </div>

        <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
          <span className="d-inline-flex align-items-center gap-1">
            <FiMapPin size={14} /> {job.location}
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            <FiBriefcase size={14} /> {formatEnumLabel(job.jobType)}
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            <FiDollarSign size={14} /> {formatSalaryRange(job.minSalary, job.maxSalary, job.salaryCurrency)}
          </span>
        </div>

        {job.description && (
          <p className="text-secondary small mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {job.description}
          </p>
        )}

        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="cb-chip cb-chip-primary">{formatEnumLabel(job.workMode)}</span>
          <span className="cb-chip">{formatEnumLabel(job.experienceLevel)}</span>
          {skills.map((skill) => (
            <span key={skill} className="cb-chip">
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between pt-2 border-top small text-muted">
        <span className="d-inline-flex align-items-center gap-1">
          <FiClock size={13} /> Posted {formatDate(job.createdAt)}
        </span>
        <span className="text-primary fw-semibold">View details →</span>
      </div>
    </div>
  );
}
