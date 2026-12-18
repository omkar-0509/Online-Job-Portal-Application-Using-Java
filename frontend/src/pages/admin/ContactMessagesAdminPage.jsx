import { useCallback, useEffect, useState } from 'react';
import { FiMessageSquare, FiSend } from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import adminService from '../../services/adminService';
import { CONTACT_MESSAGE_STATUSES, formatDate } from '../../utils/constants';

export default function ContactMessagesAdminPage() {
  const { showSuccess, showError } = useNotification();
  const [statusFilter, setStatusFilter] = useState('');
  const [messagesPage, setMessagesPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selected, setSelected] = useState(null);
  const [replyStatus, setReplyStatus] = useState('RESOLVED');
  const [adminReply, setAdminReply] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMessages = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.listContactMessages({
        status: statusFilter || undefined,
        page: targetPage,
        size: 10,
        sort: 'createdAt,desc',
      });
      setMessagesPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load contact messages.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadMessages(page);
  }, [loadMessages, page]);

  const openReplyBox = (msg) => {
    setSelected(msg);
    setReplyStatus(msg.status === 'NEW' ? 'RESOLVED' : msg.status);
    setAdminReply(msg.adminReply || '');
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await adminService.replyToContactMessage(selected.id, {
        status: replyStatus,
        adminReply: adminReply.trim() || null,
      });
      showSuccess('Contact message updated.');
      setSelected(null);
      loadMessages(page);
    } catch (err) {
      showError(err.message || 'Unable to save reply.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Sender',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <div className="small text-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => (
        <div>
          <div className="fw-medium">{row.subject}</div>
          <div className="small text-muted text-truncate" style={{ maxWidth: 280 }}>
            {row.message}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      header: 'Received',
      render: (row) => <span className="small text-muted">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Action',
      render: (row) => (
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => openReplyBox(row)}>
          <FiMessageSquare size={14} className="me-1" /> Respond
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Contact Messages</h2>
          <p className="text-muted small mb-0">Review user inquiries and record administrative replies.</p>
        </div>
        <select
          className="form-select form-select-sm"
          style={{ maxWidth: 200 }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All Statuses</option>
          {CONTACT_MESSAGE_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadMessages(page)} />}

      <div className="row g-4">
        <div className={selected ? 'col-12 col-xl-7' : 'col-12'}>
          <DataTable
            columns={columns}
            rows={messagesPage.content}
            loading={loading}
            emptyTitle="No contact messages"
            emptyDescription="No inquiries match the selected status filter."
            pagination={messagesPage}
            onPageChange={setPage}
          />
        </div>

        {selected && (
          <div className="col-12 col-xl-5">
            <div className="cb-card p-4">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <h5 className="fw-bold mb-0">{selected.subject}</h5>
                <StatusBadge status={selected.status} />
              </div>
              <div className="small text-muted mb-3">
                From <strong>{selected.name}</strong> ({selected.email})
              </div>
              <div className="p-3 bg-light rounded-3 small text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
                {selected.message}
              </div>

              <form onSubmit={handleReplySubmit}>
                <FormSelect
                  label="Update Status"
                  name="replyStatus"
                  value={replyStatus}
                  onChange={(e) => setReplyStatus(e.target.value)}
                  options={CONTACT_MESSAGE_STATUSES}
                  required
                />
                <FormInput
                  label="Admin Reply"
                  name="adminReply"
                  as="textarea"
                  rows={4}
                  value={adminReply}
                  onChange={(e) => setAdminReply(e.target.value)}
                  placeholder="Write response notes..."
                />
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary btn-sm fw-semibold" disabled={saving}>
                    <FiSend className="me-1" /> {saving ? 'Saving...' : 'Save Reply'}
                  </button>
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setSelected(null)}>
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
