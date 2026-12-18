import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({
  page = 0,
  totalPages = 0,
  totalElements = 0,
  onPageChange,
}) {
  if (totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, page + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 mt-4">
      <div className="small text-muted">
        Page <span className="fw-semibold text-dark">{page + 1}</span> of{' '}
        <span className="fw-semibold text-dark">{totalPages}</span> ({totalElements} total)
      </div>
      <nav aria-label="Pagination">
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${page <= 0 ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link d-inline-flex align-items-center"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 0}
              aria-label="Previous page"
            >
              <FiChevronLeft size={14} />
            </button>
          </li>
          {pages.map((p) => (
            <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
              <button type="button" className="page-link" onClick={() => onPageChange(p)}>
                {p + 1}
              </button>
            </li>
          ))}
          <li className={`page-item ${page >= totalPages - 1 ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link d-inline-flex align-items-center"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages - 1}
              aria-label="Next page"
            >
              <FiChevronRight size={14} />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
