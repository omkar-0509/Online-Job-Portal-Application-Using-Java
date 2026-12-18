import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiEdit, FiUsers } from 'react-icons/fi';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import employerService from '../../services/employerService';
import { formatDate, formatEnumLabel, formatSalaryRange } from '../../utils/constants';

export default function EmployerJobDetailsPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await employerService.getMyJobById(jobId);
      setJob(data);
    } catch (err) {
      setError(err.message || 'Unable to load job details.');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  if (loading) return <LoadingSpinner text="Loading job posting..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadJob} />;
  if (!job) return null;

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <Link to="/employer/manage-jobs" className="btn btn-link text-decoration-none ps-0 fw-semibold text-secondary">
          <FiArrowLeft className="me-1" /> Back to Manage Jobs
        </Link>
      </div>

      <div className="cb-card p-4 p-md-5">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-4 mb-4 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h2 className="h3 fw-bold mb-0">{job.title}</h2>
              <StatusBadge status={job.status} />
            </div>
            <div className="small text-muted">
              {job.location} · {formatEnumLabel(job.jobType)} · {formatEnumLabel(job.workMode)} · Posted {formatDate(job.createdAt)}
            </div>
          </div>
          <div className="d-flex gap-2">
            <Link to={`/employer/jobs/${job.id}/applicants`} className="btn btn-outline-primary btn-sm fw-semibold">
              <FiUsers className="me-1" /> View Applicants
            </Link>
            <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-primary btn-sm fw-semibold">
              <FiEdit className="me-1" /> Edit Job
            </Link>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-sm-4">
            <div className="p-3 bg-light rounded-3">
              <div className="small text-muted fw-semibold">Salary Range</div>
              <div className="fw-bold">{formatSalaryRange(job.minSalary, job.maxSalary, job.salaryCurrency)}</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="p-3 bg-light rounded-3">
              <div className="small text-muted fw-semibold">Experience Level</div>
              <div className="fw-bold">{formatEnumLabel(job.experienceLevel)}</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="p-3 bg-light rounded-3">
              <div className="small text-muted fw-semibold">Openings &amp; Deadline</div>
              <div className="fw-bold">
                {job.openingsCount || 1} vacancy(s) · {formatDate(job.applicationDeadline)}
              </div>
            </div>
          </div>
        </div>

        <h6 className="fw-bold">Description</h6>
        <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>{job.description}</p>

        {job.responsibilities && (
          <>
            <h6 className="fw-bold">Responsibilities</h6>
            <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>{job.responsibilities}</p>
          </>
        )}

        {job.requirements && (
          <>
            <h6 className="fw-bold">Requirements</h6>
            <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>{job.requirements}</p>
          </>
        )}

        {job.skillsRequired && (
          <div>
            <h6 className="fw-bold mb-2">Skills Required</h6>
            <div className="d-flex flex-wrap gap-2">
              {job.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean).map((skill) => (
                <span key={skill} className="cb-chip cb-chip-primary">{skill}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
