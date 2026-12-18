import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiDownload, FiSave } from 'react-icons/fi';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import useNotification from '../../hooks/useNotification';
import employerService from '../../services/employerService';
import { APPLICATION_STATUSES, formatDate } from '../../utils/constants';
import { triggerBlobDownload } from '../../utils/download';

const EMPLOYER_SETTABLE_STATUSES = APPLICATION_STATUSES.filter((s) => s.value !== 'WITHDRAWN');

export default function ApplicantDetailsPage() {
  const { applicationId } = useParams();
  const [searchParams] = useSearchParams();
  const jobIdParam = searchParams.get('jobId');
  const { showSuccess, showError } = useNotification();

  const [application, setApplication] = useState(null);
  const [status, setStatus] = useState('APPLIED');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadApplicant = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let found = null;
      if (jobIdParam) {
        const res = await employerService.getApplicationsForJob(jobIdParam, { page: 0, size: 100 });
        found = (res.content || []).find((a) => String(a.id) === String(applicationId));
      } else {
        const jobsRes = await employerService.getMyJobs({ page: 0, size: 50 });
        for (const job of jobsRes.content || []) {
          const appsRes = await employerService.getApplicationsForJob(job.id, { page: 0, size: 100 });
          found = (appsRes.content || []).find((a) => String(a.id) === String(applicationId));
          if (found) break;
        }
      }
      setApplication(found || null);
      if (found) {
        setStatus(found.status);
        setNotes(found.employerNotes || '');
      }
    } catch (err) {
      setError(err.message || 'Unable to load applicant details.');
    } finally {
      setLoading(false);
    }
  }, [applicationId, jobIdParam]);

  useEffect(() => {
    loadApplicant();
  }, [loadApplicant]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!application) return;
    setSaving(true);
    try {
      const updated = await employerService.updateApplicationStatus(application.id, {
        status,
        employerNotes: notes,
      });
      setApplication(updated);
      showSuccess('Application status updated.');
    } catch (err) {
      showError(err.message || 'Unable to update application status.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadResume = async () => {
    try {
      const res = await employerService.downloadApplicantResume(application.id);
      triggerBlobDownload(res, application.resumeFileName || 'resume.pdf');
    } catch (err) {
      showError(err.message || 'Unable to download resume.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading applicant details..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadApplicant} />;
  if (!application) {
    return (
      <EmptyState
        title="Applicant not found"
        description="This application record could not be located."
        action={
          <Link to="/employer/applicants" className="btn btn-primary btn-sm">
            Back to Applicants
          </Link>
        }
      />
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <Link to="/employer/applicants" className="btn btn-link text-decoration-none ps-0 fw-semibold text-secondary">
          <FiArrowLeft className="me-1" /> Back to Applicants
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="cb-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between gap-2 pb-3 mb-3 border-bottom">
              <div>
                <h2 className="h4 fw-bold mb-1">{application.applicantName}</h2>
                <div className="small text-muted">{application.applicantEmail}</div>
              </div>
              <StatusBadge status={application.status} />
            </div>

            <div className="small text-muted mb-3">
              Applied for <strong>{application.jobTitle}</strong> on {formatDate(application.appliedAt)}
            </div>

            <h6 className="fw-bold">Cover Letter</h6>
            <div className="p-3 rounded-3 bg-light small text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
              {application.coverLetter || 'No cover letter submitted.'}
            </div>

            {application.resumeId && (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm fw-semibold"
                onClick={handleDownloadResume}
              >
                <FiDownload className="me-1" /> Download Resume ({application.resumeFileName})
              </button>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="cb-card p-4">
            <h5 className="fw-bold mb-3">Update Review Status</h5>
            {application.status === 'WITHDRAWN' ? (
              <div className="alert alert-secondary small mb-0">
                This application was withdrawn by the candidate and can no longer be updated.
              </div>
            ) : (
              <form onSubmit={handleUpdate}>
                <FormSelect
                  label="Application Stage"
                  name="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  options={EMPLOYER_SETTABLE_STATUSES}
                  required
                />
                <FormInput
                  label="Internal / Candidate Notes"
                  name="notes"
                  as="textarea"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add interview feedback or next-step notes..."
                />
                <button type="submit" className="btn btn-primary w-100 fw-semibold" disabled={saving}>
                  <FiSave className="me-1" /> {saving ? 'Updating...' : 'Save Decision'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
