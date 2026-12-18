import { formatEnumLabel } from '../utils/constants';

const STATUS_STYLE_MAP = {
  OPEN: 'bg-success-subtle text-success border border-success-subtle',
  ACTIVE: 'bg-success-subtle text-success border border-success-subtle',
  VERIFIED: 'bg-success-subtle text-success border border-success-subtle',
  OFFERED: 'bg-success-subtle text-success border border-success-subtle',
  RESOLVED: 'bg-success-subtle text-success border border-success-subtle',
  SHORTLISTED: 'bg-info-subtle text-info-emphasis border border-info-subtle',
  INTERVIEW: 'bg-primary-subtle text-primary border border-primary-subtle',
  UNDER_REVIEW: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  IN_PROGRESS: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  PAUSED: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  APPLIED: 'bg-primary-subtle text-primary border border-primary-subtle',
  NEW: 'bg-primary-subtle text-primary border border-primary-subtle',
  DRAFT: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
  INACTIVE: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
  WITHDRAWN: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
  CLOSED: 'bg-danger-subtle text-danger border border-danger-subtle',
  REJECTED: 'bg-danger-subtle text-danger border border-danger-subtle',
  SUSPENDED: 'bg-danger-subtle text-danger border border-danger-subtle',
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toUpperCase();
  const badgeClass = STATUS_STYLE_MAP[key] || 'bg-light text-dark border';

  return (
    <span className={`badge rounded-pill px-2 py-1 fw-semibold ${badgeClass}`}>
      {label || formatEnumLabel(status)}
    </span>
  );
}
