import EmptyState from './EmptyState';
import LoadingSpinner from './LoadingSpinner';
import Pagination from './Pagination';

export default function DataTable({
  columns = [],
  rows = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no items to display right now.',
  keyField = 'id',
  pagination,
  onPageChange,
}) {
  if (loading) {
    return <LoadingSpinner text="Loading records..." />;
  }

  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div>
      <div className="cb-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover cb-table mb-0">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className={col.headerClassName || ''}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row[keyField] ?? idx}>
                  {columns.map((col) => (
                    <td key={col.key} className={col.cellClassName || ''}>
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && onPageChange && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalElements={pagination.totalElements}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
