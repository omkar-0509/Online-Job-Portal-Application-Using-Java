import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import ConfirmationModal from '../../components/ConfirmationModal';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import applicationService from '../../services/applicationService';
import jobService from '../../services/jobService';
import { formatDate, formatEnumLabel, formatSalaryRange } from '../../utils/constants';

const PIPELINE_STEPS = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFERED'];

export default function ApplicationDetailsPage() {
  const { applicationId } = useParams();
  const { showSuccess, showError } = useNotification();

  const [application, setApplication] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const appsPage = await applicationService.getMyApplications({ page: 0, size: 100 });
      const found = (appsPage.content || []).find((item) => String(item.id) === String(applicationId));
      setApplication(found || null);
      if (found) {
        try {
          const jobData = await jobService.getJobById(found.jobId);
          setJob(jobData);
        } catch {
          // Job details supplementary
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to load application details.');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleWithdraw = async () => {
    if (!application) return;
    setWithdrawing(true);
    try {
      const updated = await applicationService.withdrawApplication(application.id);
      setApplication(updated);
      setShowWithdrawModal(false);
      showSuccess('Application withdrawn.');
    } catch (err) {
      showError(err.message || 'Unable to withdraw application.');
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading application details..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDetails} />;
  if (!application) {
    return (
      <EmptyState
        title="Application not found"
        description="This application record could not be found in your account."
        action={
          <Link to="/job-seeker/applications" className="btn btn-primary btn-sm">
            Back to My Applications
          </Link>
        }
      />
    );
  }

  const activeIdx = PIPELINE_STEPS.indexOf(application.status);

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <Link to="/job-seeker/applications" className="btn btn-link text-decoration-none ps-0 fw-semibold text-secondary">
          <FiArrowLeft className="me-1" /> Back to My Applications
        </Link>
      </div>

      <div className="cb-card p-4 p-md-5">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-4 mb-4 border-bottom">
          <div>
            <div className="small text-primary fw-semibold mb-1">{application.companyName}</div>
            <h2 className="h4 fw-bold mb-1">{application.jobTitle}</h2>
            <div className="small text-muted">
              Applied on {formatDate(application.appliedAt)} · Last updated {formatDate(application.updatedAt)}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <StatusBadge status={application.status} />
            {application.status !== 'WITHDRAWN' && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => setShowWithdrawModal(true)}
              >
                <FiXCircle className="me-1" /> Withdraw
              </button>
            )}
          </div>
        </div>

        {/* Tracking Pipeline */}
        <div className="mb-4">
          <h6 className="fw-bold mb-3">Application Tracking</h6>
          <div className="row g-2">
            {PIPELINE_STEPS.map((step, idx) => {
              const reached = activeIdx >= idx;
              return (
                <div key={step} className="col-6 col-sm">
                  <div
                    className={`p-2 rounded-3 border text-center small ${
                      reached ? 'bg-primary-subtle border-primary text-primary fw-semibold' : 'bg-light text-muted'
                    }`}
                  >
                    <FiCheckCircle className="me-1" size={13} />
                    {formatEnumLabel(step)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <h6 className="fw-bold mb-2">Cover Letter</h6>
            <div className="p-3 rounded-3 bg-light small text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
              {application.coverLetter || 'No cover letter was included with this application.'}
            </div>

            {application.employerNotes && (
              <div>
                <h6 className="fw-bold mb-2">Employer Feedback / Notes</h6>
                <div className="p-3 rounded-3 bg-info-subtle text-info-emphasis small">
                  {application.employerNotes}
                </div>
              </div>
            )}
          </div>

          <div className="col-12 col-lg-5">
            <div className="p-3 rounded-3 border bg-light small">
              <h6 className="fw-bold mb-3">Submission Summary</h6>
              <dl className="row mb-0">
                <dt className="col-5 text-muted">Resume Used</dt>
                <dd className="col-7">{application.resumeFileName || 'Primary / None'}</dd>
                {job && (
                  <>
                    <dt className="col-5 text-muted">Location</dt>
                    <dd className="col-7">{job.location}</dd>
                    <dt className="col-5 text-muted">Work Mode</dt>
                    <dd className="col-7">{formatEnumLabel(job.workMode)}</dd>
                    <dt className="col-5 text-muted">Compensation</dt>
                    <dd className="col-7">{formatSalaryRange(job.minSalary, job.maxSalary, job.salaryCurrency)}</dd>
                  </>
                )}
              </dl>
              <div className="mt-3">
                <Link to={`/job-seeker/jobs/${application.jobId}`} className="btn btn-outline-primary btn-sm w-100">
                  View Full Job Posting
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal
        show={showWithdrawModal}
        title="Withdraw Application"
        message="Are you sure you want to withdraw this application?"
        confirmText="Withdraw"
        loading={withdrawing}
        onConfirm={handleWithdraw}
        onCancel={() => setShowWithdrawModal(false)}
      />
    </div>
  );
}
