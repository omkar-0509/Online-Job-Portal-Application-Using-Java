import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiXCircle } from 'react-icons/fi';
import ConfirmationModal from '../../components/ConfirmationModal';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import applicationService from '../../services/applicationService';
import { formatDate } from '../../utils/constants';

export default function MyApplicationsPage() {
  const { showSuccess, showError } = useNotification();
  const [appsPage, setAppsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadApplications = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.getMyApplications({ page: targetPage, size: 10, sort: 'appliedAt,desc' });
      setAppsPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load your applications.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadApplications(page);
  }, [loadApplications, page]);

  const handleWithdrawConfirm = async () => {
    if (!withdrawTarget) return;
    setProcessing(true);
    try {
      await applicationService.withdrawApplication(withdrawTarget.id);
      showSuccess('Application withdrawn.');
      setWithdrawTarget(null);
      loadApplications(page);
    } catch (err) {
      showError(err.message || 'Unable to withdraw application.');
    } finally {
      setProcessing(false);
    }
  };

  const columns = [
    {
      key: 'jobTitle',
      header: 'Job & Company',
      render: (row) => (
        <div>
          <Link to={`/job-seeker/jobs/${row.jobId}`} className="fw-semibold text-dark">
            {row.jobTitle}
          </Link>
          <div className="small text-muted">{row.companyName}</div>
        </div>
      ),
    },
    {
      key: 'resumeFileName',
      header: 'Resume',
      render: (row) => <span className="small text-secondary">{row.resumeFileName || 'Primary / None'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'appliedAt',
      header: 'Applied Date',
      render: (row) => <span className="small text-muted">{formatDate(row.appliedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="d-flex gap-2">
          <Link to={`/job-seeker/applications/${row.id}`} className="btn btn-outline-primary btn-sm">
            <FiEye size={14} className="me-1" /> Details
          </Link>
          {row.status !== 'WITHDRAWN' && (
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => setWithdrawTarget(row)}
            >
              <FiXCircle size={14} className="me-1" /> Withdraw
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">My Applications</h2>
          <p className="text-muted small mb-0">Track status updates from employers across your applications.</p>
        </div>
        <Link to="/job-seeker/jobs" className="btn btn-primary btn-sm fw-semibold">
          Browse More Jobs
        </Link>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadApplications(page)} />}

      <DataTable
        columns={columns}
        rows={appsPage.content}
        loading={loading}
        emptyTitle="No applications submitted yet"
        emptyDescription="Apply to open positions to monitor your progress here."
        pagination={appsPage}
        onPageChange={setPage}
      />

      <ConfirmationModal
        show={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message={`Withdraw your application for "${withdrawTarget?.jobTitle}" at ${withdrawTarget?.companyName}?`}
        confirmText="Withdraw"
        loading={processing}
        onConfirm={handleWithdrawConfirm}
        onCancel={() => setWithdrawTarget(null)}
      />
    </div>
  );
}
