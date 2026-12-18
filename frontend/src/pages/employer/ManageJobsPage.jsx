import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit, FiEye, FiPlusCircle, FiTrash2, FiUsers, FiXCircle } from 'react-icons/fi';
import ConfirmationModal from '../../components/ConfirmationModal';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import employerService from '../../services/employerService';
import { formatDate, formatEnumLabel, JOB_STATUSES } from '../../utils/constants';

export default function ManageJobsPage() {
  const { showSuccess, showError } = useNotification();
  const [jobsPage, setJobsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [closingId, setClosingId] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadJobs = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await employerService.getMyJobs({ page: targetPage, size: 10, sort: 'createdAt,desc' });
      setJobsPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load posted jobs.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadJobs(page);
  }, [loadJobs, page]);

  const handleCloseJob = async (job) => {
    setClosingId(job.id);
    try {
      await employerService.updateJob(job.id, {
        title: job.title,
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities,
        category: job.category,
        location: job.location,
        jobType: job.jobType,
        workMode: job.workMode,
        experienceLevel: job.experienceLevel,
        minSalary: job.minSalary,
        maxSalary: job.maxSalary,
        salaryCurrency: job.salaryCurrency,
        skillsRequired: job.skillsRequired,
        openingsCount: job.openingsCount,
        applicationDeadline: job.applicationDeadline,
        status: 'CLOSED',
      });
      showSuccess(`"${job.title}" marked as closed.`);
      loadJobs(page);
    } catch (err) {
      showError(err.message || 'Unable to close job.');
    } finally {
      setClosingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setProcessing(true);
    try {
      await employerService.deleteJob(deleteTarget.id);
      showSuccess('Job deleted successfully.');
      setDeleteTarget(null);
      loadJobs(page);
    } catch (err) {
      showError(err.message || 'Unable to delete job.');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRows = (jobsPage.content || []).filter((job) => {
    const matchesSearch =
      !search.trim() ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.location.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: 'title',
      header: 'Job Title',
      render: (row) => (
        <div>
          <Link to={`/employer/jobs/${row.id}`} className="fw-semibold text-dark">
            {row.title}
          </Link>
          <div className="small text-muted">
            {row.location} · {formatEnumLabel(row.workMode)}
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
      header: 'Posted',
      render: (row) => <span className="small text-muted">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="d-flex flex-wrap gap-1">
          <Link to={`/employer/jobs/${row.id}`} className="btn btn-outline-secondary btn-sm" title="View">
            <FiEye size={14} />
          </Link>
          <Link to={`/employer/jobs/${row.id}/edit`} className="btn btn-outline-primary btn-sm" title="Edit">
            <FiEdit size={14} />
          </Link>
          <Link to={`/employer/jobs/${row.id}/applicants`} className="btn btn-outline-info btn-sm" title="Applicants">
            <FiUsers size={14} />
          </Link>
          {row.status !== 'CLOSED' && (
            <button
              type="button"
              className="btn btn-outline-warning btn-sm"
              onClick={() => handleCloseJob(row)}
              disabled={closingId === row.id}
              title="Close Job"
            >
              <FiXCircle size={14} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => setDeleteTarget(row)}
            title="Delete Job"
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Manage Jobs</h2>
          <p className="text-muted small mb-0">Edit, close, delete, or review applicants for your job listings.</p>
        </div>
        <Link to="/employer/post-job" className="btn btn-primary btn-sm fw-semibold">
          <FiPlusCircle className="me-1" /> Post New Job
        </Link>
      </div>

      <div className="cb-card p-3 mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search your jobs by title or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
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
        emptyTitle="No matching jobs"
        emptyDescription="Post a new job or adjust your search filter."
        pagination={jobsPage}
        onPageChange={setPage}
      />

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title="Delete Job Posting"
        message={`Delete "${deleteTarget?.title}" permanently? This also removes associated applications.`}
        confirmText="Delete Job"
        loading={processing}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
