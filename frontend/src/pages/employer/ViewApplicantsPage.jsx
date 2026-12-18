import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheck, FiDownload, FiEye, FiX } from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import employerService from '../../services/employerService';
import { APPLICATION_STATUSES, formatDate } from '../../utils/constants';
import { triggerBlobDownload } from '../../utils/download';

export default function ViewApplicantsPage() {
  const { jobId: routeJobId } = useParams();
  const { showSuccess, showError } = useNotification();

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(routeJobId || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [appsPage, setAppsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (routeJobId) {
      setSelectedJobId(routeJobId);
      setPage(0);
    }
  }, [routeJobId]);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await employerService.getMyJobs({ page: 0, size: 100, sort: 'createdAt,desc' });
        const list = res.content || [];
        setJobs(list);
        if (!routeJobId && list.length > 0 && !selectedJobId) {
          setSelectedJobId(String(list[0].id));
        }
      } catch (err) {
        setError(err.message || 'Unable to load your jobs.');
      }
    };
    loadJobs();
  }, [routeJobId, selectedJobId]);

  const loadApplicants = useCallback(async (targetPage = page) => {
    if (!selectedJobId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await employerService.getApplicationsForJob(selectedJobId, {
        status: statusFilter || undefined,
        page: targetPage,
        size: 10,
        sort: 'appliedAt,desc',
      });
      setAppsPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load applicants.');
    } finally {
      setLoading(false);
    }
  }, [selectedJobId, statusFilter, page]);

  useEffect(() => {
    loadApplicants(page);
  }, [loadApplicants, page]);

  const handleStatusChange = async (applicationId, nextStatus) => {
    try {
      await employerService.updateApplicationStatus(applicationId, { status: nextStatus });
      showSuccess(`Applicant marked as ${nextStatus}.`);
      loadApplicants(page);
    } catch (err) {
      showError(err.message || 'Unable to update application status.');
    }
  };

  const handleDownloadResume = async (row) => {
    try {
      const response = await employerService.downloadApplicantResume(row.id);
      triggerBlobDownload(response, row.resumeFileName || 'applicant_resume.pdf');
    } catch (err) {
      showError(err.message || 'Resume unavailable for download.');
    }
  };

  const columns = [
    {
      key: 'applicantName',
      header: 'Applicant',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.applicantName}</div>
          <div className="small text-muted">{row.applicantEmail}</div>
        </div>
      ),
    },
    {
      key: 'resumeFileName',
      header: 'Resume',
      render: (row) =>
        row.resumeId ? (
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
            onClick={() => handleDownloadResume(row)}
          >
            <FiDownload size={13} /> {row.resumeFileName}
          </button>
        ) : (
          <span className="small text-muted">None attached</span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'appliedAt',
      header: 'Applied',
      render: (row) => <span className="small text-muted">{formatDate(row.appliedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="d-flex flex-wrap gap-1">
          <Link
            to={`/employer/applicants/${row.id}?jobId=${row.jobId}`}
            className="btn btn-outline-primary btn-sm"
            title="Applicant Details"
          >
            <FiEye size={14} />
          </Link>
          {row.status !== 'WITHDRAWN' && (
            <>
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={() => handleStatusChange(row.id, 'SHORTLISTED')}
                title="Shortlist"
              >
                <FiCheck size={14} />
              </button>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => handleStatusChange(row.id, 'REJECTED')}
                title="Reject"
              >
                <FiX size={14} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Job Applicants</h2>
        <p className="text-muted small mb-0">Review candidates, download resumes, and manage hiring stages.</p>
      </div>

      <div className="cb-card p-3 mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <label className="form-label small fw-semibold mb-1">Select Job</label>
            <select
              className="form-select form-select-sm"
              value={selectedJobId}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                setPage(0);
              }}
            >
              {jobs.length === 0 && <option value="">No jobs posted</option>}
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.location})
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Filter by Status</label>
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Statuses</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadApplicants(page)} />}

      <DataTable
        columns={columns}
        rows={appsPage.content}
        loading={loading}
        emptyTitle="No applicants found"
        emptyDescription="No candidates have applied matching the selected job and filter."
        pagination={appsPage}
        onPageChange={setPage}
      />
    </div>
  );
}
