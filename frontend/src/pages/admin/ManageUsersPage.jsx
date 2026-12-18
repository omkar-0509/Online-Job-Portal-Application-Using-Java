import { useCallback, useEffect, useState } from 'react';
import ConfirmationModal from '../../components/ConfirmationModal';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import adminService from '../../services/adminService';
import { ACCOUNT_STATUSES, formatDate, USER_ROLES } from '../../utils/constants';

export default function ManageUsersPage({ fixedRole = '', title = 'Manage Users', subtitle = 'Search platform accounts and update user statuses.' }) {
  const { showSuccess, showError } = useNotification();
  const [roleFilter, setRoleFilter] = useState(fixedRole);
  const [search, setSearch] = useState('');
  const [usersPage, setUsersPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setRoleFilter(fixedRole);
    setPage(0);
  }, [fixedRole]);

  const loadUsers = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getUsers({
        role: (fixedRole || roleFilter) || undefined,
        page: targetPage,
        size: 10,
        sort: 'createdAt,desc',
      });
      setUsersPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [fixedRole, roleFilter, page]);

  useEffect(() => {
    loadUsers(page);
  }, [loadUsers, page]);

  const handleConfirmStatusUpdate = async () => {
    if (!pendingAction) return;
    setProcessing(true);
    try {
      await adminService.updateUserStatus(pendingAction.user.id, pendingAction.nextStatus);
      showSuccess(`User status updated to ${pendingAction.nextStatus}.`);
      setPendingAction(null);
      loadUsers(page);
    } catch (err) {
      showError(err.message || 'Failed to update user status.');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRows = (usersPage.content || []).filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return u.fullName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const columns = [
    {
      key: 'fullName',
      header: 'User',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.fullName}</div>
          <div className="small text-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <span className="cb-chip">{row.role}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (row) => <span className="small text-muted">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Update Status',
      render: (row) => (
        <select
          className="form-select form-select-sm"
          style={{ maxWidth: 160 }}
          value={row.status}
          onChange={(e) => setPendingAction({ user: row, nextStatus: e.target.value })}
          aria-label={`Change status for ${row.email}`}
        >
          {ACCOUNT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">{title}</h2>
        <p className="text-muted small mb-0">{subtitle}</p>
      </div>

      <div className="cb-card p-3 mb-3">
        <div className="row g-2">
          <div className={fixedRole ? 'col-12' : 'col-md-8'}>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {!fixedRole && (
            <div className="col-md-4">
              <select
                className="form-select form-select-sm"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">All Roles</option>
                {Object.values(USER_ROLES).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadUsers(page)} />}

      <DataTable
        columns={columns}
        rows={filteredRows}
        loading={loading}
        emptyTitle="No users found"
        emptyDescription="No accounts match the selected filter."
        pagination={usersPage}
        onPageChange={setPage}
      />

      <ConfirmationModal
        show={Boolean(pendingAction)}
        title="Confirm Account Status Change"
        message={`Change status for ${pendingAction?.user?.email} from ${pendingAction?.user?.status} to ${pendingAction?.nextStatus}?`}
        confirmText="Update Status"
        confirmVariant={pendingAction?.nextStatus === 'SUSPENDED' ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleConfirmStatusUpdate}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
