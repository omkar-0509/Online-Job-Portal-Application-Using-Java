import { useCallback, useEffect, useState } from 'react';
import ConfirmationModal from '../../components/ConfirmationModal';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import adminService from '../../services/adminService';
import { formatDate, JOB_STATUSES } from '../../utils/constants';

export default function ManageAdminJobsPage() {
  const { showSuccess, showError } = useNotification();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [jobsPage, setJobsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadJobs = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getAllJobs({
        status: statusFilter || undefined,
        page: targetPage,
        size: 10,
        sort: 'createdAt,desc',
      });
      setJobsPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadJobs(page);
  }, [loadJobs, page]);

  const handleConfirmStatus = async () => {
    if (!pendingAction) return;
    setProcessing(true);
    try {
      await adminService.updateJobStatus(pendingAction.job.id, pendingAction.nextStatus);
      showSuccess(`Job status updated to ${pendingAction.nextStatus}.`);
      setPendingAction(null);
      loadJobs(page);
    } catch (err) {
      showError(err.message || 'Failed to update job status.');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRows = (jobsPage.content || []).filter((j) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      j.title?.toLowerCase().includes(q) ||
      j.companyName?.toLowerCase().includes(q) ||
      j.location?.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'title',
      header: 'Job & Company',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.title}</div>
          <div className="small text-muted">
            {row.companyName} · {row.location}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <span className="small">{row.category}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row) => <span className="small text-muted">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Moderate Status',
      render: (row) => (
        <select
          className="form-select form-select-sm"
          style={{ maxWidth: 140 }}
          value={row.status}
          onChange={(e) => setPendingAction({ job: row, nextStatus: e.target.value })}
          aria-label={`Change status for ${row.title}`}
        >
          {JOB_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Manage Jobs</h2>
        <p className="text-muted small mb-0">Moderate all job postings across employers.</p>
      </div>

      <div className="cb-card p-3 mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search by job title, company, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Statuses</option>
              {JOB_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadJobs(page)} />}

      <DataTable
        columns={columns}
        rows={filteredRows}
        loading={loading}
        emptyTitle="No jobs found"
        emptyDescription="No postings match your current filter."
        pagination={jobsPage}
        onPageChange={setPage}
      />

      <ConfirmationModal
        show={Boolean(pendingAction)}
        title="Confirm Job Status Update"
        message={`Change status of "${pendingAction?.job?.title}" to ${pendingAction?.nextStatus}?`}
        confirmText="Update Status"
        confirmVariant={pendingAction?.nextStatus === 'CLOSED' ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleConfirmStatus}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
