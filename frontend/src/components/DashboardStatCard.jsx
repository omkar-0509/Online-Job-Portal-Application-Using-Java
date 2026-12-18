export default function DashboardStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg = 'bg-primary-subtle text-primary',
}) {
  return (
    <div className="cb-card p-3 p-md-4 h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="text-muted small fw-semibold text-uppercase mb-1">{title}</div>
          <div className="fs-3 fw-bold text-dark lh-sm">{value ?? 0}</div>
          {subtitle && <div className="small text-muted mt-1">{subtitle}</div>}
        </div>
        {Icon && (
          <div className={`cb-stat-icon ${iconBg} flex-shrink-0`}>
            <Icon />
          </div>
        )}
      </div>
    </div>
  );
}
