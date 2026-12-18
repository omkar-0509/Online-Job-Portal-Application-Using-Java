import { FiInbox } from 'react-icons/fi';

export default function EmptyState({
  icon: Icon = FiInbox,
  title = 'No results found',
  description = 'Try adjusting your search or filter criteria.',
  action,
}) {
  return (
    <div className="cb-card p-5 text-center">
      <div
        className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle bg-light text-secondary"
        style={{ width: 60, height: 60 }}
      >
        <Icon size={26} />
      </div>
      <h5 className="fw-bold mb-1">{title}</h5>
      <p className="text-muted mb-3 mx-auto" style={{ maxWidth: 420 }}>
        {description}
      </p>
      {action}
    </div>
  );
}
