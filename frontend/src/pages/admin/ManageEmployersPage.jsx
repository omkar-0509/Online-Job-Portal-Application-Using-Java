import { useCallback, useEffect, useState } from 'react';
import { FiCheckCircle, FiShieldOff } from 'react-icons/fi';
import ConfirmationModal from '../../components/ConfirmationModal';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import adminService from '../../services/adminService';
import { formatDate } from '../../utils/constants';

export default function ManageEmployersPage() {
  const { showSuccess, showError } = useNotification();
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [search, setSearch] = useState('');
  const [employersPage, setEmployersPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadEmployers = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getEmployers({
        verified: verifiedFilter !== '' ? verifiedFilter : undefined,
        page: targetPage,
        size: 10,
        sort: 'createdAt,desc',
      });
      setEmployersPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load employers.');
    } finally {
      setLoading(false);
    }
  }, [verifiedFilter, page]);

  useEffect(() => {
    loadEmployers(page);
  }, [loadEmployers, page]);

  const handleConfirmVerify = async () => {
    if (!pendingAction) return;
    setProcessing(true);
    try {
      await adminService.verifyEmployer(pendingAction.employer.id, pendingAction.verified);
      showSuccess(
        pendingAction.verified
          ? `${pendingAction.employer.companyName} is now verified.`
          : `Verification revoked for ${pendingAction.employer.companyName}.`
      );
      setPendingAction(null);
      loadEmployers(page);
    } catch (err) {
      showError(err.message || 'Unable to update employer verification.');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRows = (employersPage.content || []).filter((emp) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      emp.companyName?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q) ||
      emp.industry?.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'companyName',
      header: 'Company & Contact',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.companyName}</div>
          <div className="small text-muted">
            {row.fullName} · {row.email}
          </div>
        </div>
      ),
    },
    {
      key: 'industry',
      header: 'Industry & Location',
      render: (row) => (
        <div className="small">
          <div>{row.industry || '—'}</div>
          <div className="text-muted">{row.location || '—'}</div>
        </div>
      ),
    },
    {
      key: 'verified',
      header: 'Verification',
      render: (row) => (
        <StatusBadge
          status={row.verified ? 'VERIFIED' : 'INACTIVE'}
          label={row.verified ? 'Verified' : 'Unverified'}
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (row) => <span className="small text-muted">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.verified ? (
          <button
            type="button"
            className="btn btn-outline-warning btn-sm"
            onClick={() => setPendingAction({ employer: row, verified: false })}
          >
            <FiShieldOff size={14} className="me-1" /> Revoke
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-outline-success btn-sm"
            onClick={() => setPendingAction({ employer: row, verified: true })}
          >
            <FiCheckCircle size={14} className="me-1" /> Verify
          </button>
        ),
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Manage Employers</h2>
        <p className="text-muted small mb-0">Inspect company profiles and approve employer verification status.</p>
      </div>

      <div className="cb-card p-3 mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search by company name, email, or industry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={verifiedFilter}
              onChange={(e) => {
                setVerifiedFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Employers</option>
              <option value="true">Verified Only</option>
              <option value="false">Pending Verification</option>
            </select>
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadEmployers(page)} />}

      <DataTable
        columns={columns}
        rows={filteredRows}
        loading={loading}
        emptyTitle="No employers found"
        emptyDescription="No employer profiles match the selected filter."
        pagination={employersPage}
        onPageChange={setPage}
      />

      <ConfirmationModal
        show={Boolean(pendingAction)}
        title={pendingAction?.verified ? 'Verify Employer' : 'Revoke Employer Verification'}
        message={
          pendingAction?.verified
            ? `Verify "${pendingAction?.employer?.companyName}" so they appear in public verified employer listings?`
            : `Revoke verified badge for "${pendingAction?.employer?.companyName}"?`
        }
        confirmText={pendingAction?.verified ? 'Verify Company' : 'Revoke Verification'}
        confirmVariant={pendingAction?.verified ? 'success' : 'warning'}
        loading={processing}
        onConfirm={handleConfirmVerify}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
