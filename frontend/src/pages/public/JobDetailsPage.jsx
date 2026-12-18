import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiBookmark,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiLayers,
  FiMapPin,
  FiSend,
  FiUsers,
} from 'react-icons/fi';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import FormInput from '../../components/FormInput';
import JobCard from '../../components/JobCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import applicationService from '../../services/applicationService';
import employerService from '../../services/employerService';
import jobService from '../../services/jobService';
import resumeService from '../../services/resumeService';
import savedJobService from '../../services/savedJobService';
import { formatDate, formatEnumLabel, formatSalaryRange, USER_ROLES } from '../../utils/constants';

export default function JobDetailsPage({ backPath = '/jobs', detailPathPrefix = '/jobs' }) {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const { showSuccess, showError } = useNotification();

  const [job, setJob] = useState(null);
  const [employer, setEmployer] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingJob, setSavingJob] = useState(false);

  const loadJobDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const jobData = await jobService.getJobById(jobId);
      setJob(jobData);

      const [empResult, simResult] = await Promise.allSettled([
        employerService.getPublicProfile(jobData.employerId),
        jobService.searchJobs({ category: jobData.category, page: 0, size: 4 }),
      ]);

      if (empResult.status === 'fulfilled') {
        setEmployer(empResult.value);
      }
      if (simResult.status === 'fulfilled') {
        setSimilarJobs((simResult.value.content || []).filter((j) => String(j.id) !== String(jobId)).slice(0, 3));
      }

      if (isAuthenticated && role === USER_ROLES.JOB_SEEKER) {
        const [resumeRes, savedRes, appsRes] = await Promise.allSettled([
          resumeService.getMyResumes(),
          savedJobService.getMySavedJobs({ page: 0, size: 100 }),
          applicationService.getMyApplications({ page: 0, size: 100 }),
        ]);

        if (resumeRes.status === 'fulfilled') {
          const list = resumeRes.value || [];
          setResumes(list);
          const primary = list.find((r) => r.primary) || list[0];
          if (primary) setSelectedResumeId(String(primary.id));
        }
        if (savedRes.status === 'fulfilled') {
          setIsSaved((savedRes.value.content || []).some((s) => String(s.jobId) === String(jobId)));
        }
        if (appsRes.status === 'fulfilled') {
          setHasApplied((appsRes.value.content || []).some((a) => String(a.jobId) === String(jobId)));
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to load job details.');
    } finally {
      setLoading(false);
    }
  }, [jobId, isAuthenticated, role]);

  useEffect(() => {
    loadJobDetails();
  }, [loadJobDetails]);

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role !== USER_ROLES.JOB_SEEKER) {
      showError('Only Job Seeker accounts can save jobs.');
      return;
    }
    setSavingJob(true);
    try {
      if (isSaved) {
        await savedJobService.unsaveJob(job.id);
        setIsSaved(false);
        showSuccess('Job removed from saved jobs.');
      } else {
        await savedJobService.saveJob(job.id);
        setIsSaved(true);
        showSuccess('Job saved successfully.');
      }
    } catch (err) {
      showError(err.message || 'Failed to update saved job.');
    } finally {
      setSavingJob(false);
    }
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role !== USER_ROLES.JOB_SEEKER) {
      showError('Please sign in with a Job Seeker account to apply.');
      return;
    }
    setShowApplyForm((prev) => !prev);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await applicationService.applyToJob({
        jobId: job.id,
        resumeId: selectedResumeId ? Number(selectedResumeId) : null,
        coverLetter: coverLetter.trim() || null,
      });
      setHasApplied(true);
      setShowApplyForm(false);
      showSuccess('Application submitted successfully!');
    } catch (err) {
      showError(err.message || 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading job details..." fullHeight />;
  if (error) {
    return (
      <div className="container py-5">
        <ErrorMessage message={error} onRetry={loadJobDetails} />
      </div>
    );
  }
  if (!job) {
    return (
      <div className="container py-5">
        <EmptyState title="Job not found" description="This job posting may have been removed." />
      </div>
    );
  }

  const skills = (job.skillsRequired || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="container py-4 py-md-5">
      <div className="mb-3">
        <Link to={backPath} className="btn btn-link text-decoration-none ps-0 text-secondary fw-semibold">
          <FiArrowLeft className="me-1" /> Back to Jobs
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="cb-card p-4 p-md-5 mb-4">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="fw-semibold text-primary d-inline-flex align-items-center gap-1">
                {job.companyName}
                {job.companyVerified && <FiCheckCircle size={15} className="text-success" />}
              </span>
              <StatusBadge status={job.status} />
            </div>

            <h1 className="h2 fw-bold mb-3">{job.title}</h1>

            <div className="d-flex flex-wrap gap-3 text-muted small pb-4 mb-4 border-bottom">
              <span className="d-inline-flex align-items-center gap-1">
                <FiMapPin size={15} /> {job.location}
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <FiBriefcase size={15} /> {formatEnumLabel(job.jobType)} · {formatEnumLabel(job.workMode)}
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <FiLayers size={15} /> {formatEnumLabel(job.experienceLevel)}
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <FiDollarSign size={15} /> {formatSalaryRange(job.minSalary, job.maxSalary, job.salaryCurrency)}
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <FiUsers size={15} /> {job.openingsCount || 1} opening(s)
              </span>
              {job.applicationDeadline && (
                <span className="d-inline-flex align-items-center gap-1">
                  <FiCalendar size={15} /> Apply before {formatDate(job.applicationDeadline)}
                </span>
              )}
            </div>

            <div className="d-flex flex-wrap gap-2 mb-4">
              {hasApplied ? (
                <button type="button" className="btn btn-success px-4 fw-semibold" disabled>
                  <FiCheckCircle className="me-1" /> Applied
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary px-4 fw-semibold"
                  onClick={handleApplyClick}
                  disabled={job.status !== 'OPEN'}
                >
                  <FiSend className="me-1" /> {job.status === 'OPEN' ? 'Apply Now' : 'Applications Closed'}
                </button>
              )}

              <button
                type="button"
                className={`btn ${isSaved ? 'btn-secondary' : 'btn-outline-secondary'} px-3 fw-semibold`}
                onClick={handleSaveToggle}
                disabled={savingJob}
              >
                <FiBookmark className="me-1" /> {isSaved ? 'Saved' : 'Save Job'}
              </button>
            </div>

            {showApplyForm && !hasApplied && (
              <form onSubmit={handleSubmitApplication} className="bg-light border rounded-4 p-4 mb-4">
                <h5 className="fw-bold mb-3">Submit Your Application</h5>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Attach Resume</label>
                  <select
                    className="form-select"
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                  >
                    <option value="">Use Primary Resume (if available)</option>
                    {resumes.map((resume) => (
                      <option key={resume.id} value={resume.id}>
                        {resume.title} ({resume.fileName}){resume.primary ? ' — Primary' : ''}
                      </option>
                    ))}
                  </select>
                  {resumes.length === 0 && (
                    <div className="form-text">
                      No uploaded resumes yet. You can still apply or{' '}
                      <Link to="/job-seeker/resumes/upload">upload a resume first</Link>.
                    </div>
                  )}
                </div>

                <FormInput
                  label="Cover Letter"
                  name="coverLetter"
                  as="textarea"
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Highlight your relevant experience and why this role fits your background..."
                />

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary fw-semibold" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Confirm & Submit Application'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowApplyForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="mb-4">
              <h5 className="fw-bold mb-2">Job Description</h5>
              <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
                {job.description}
              </p>
            </div>

            {job.responsibilities && (
              <div className="mb-4">
                <h5 className="fw-bold mb-2">Key Responsibilities</h5>
                <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
                  {job.responsibilities}
                </p>
              </div>
            )}

            {job.requirements && (
              <div className="mb-4">
                <h5 className="fw-bold mb-2">Required Qualifications</h5>
                <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
                  {job.requirements}
                </p>
              </div>
            )}

            {skills.length > 0 && (
              <div>
                <h5 className="fw-bold mb-2">Required Skills</h5>
                <div className="d-flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span key={skill} className="cb-chip cb-chip-primary">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="cb-card p-4 mb-4">
            <h5 className="fw-bold mb-3">About the Company</h5>
            <div className="fw-semibold fs-6 mb-1">{employer?.companyName || job.companyName}</div>
            {employer?.industry && <div className="small text-primary mb-2">{employer.industry}</div>}
            <p className="small text-muted mb-3">
              {employer?.description || 'Verified employer hiring through CareerBridge.'}
            </p>
            <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-0">
              {employer?.location && (
                <li>
                  <strong>Headquarters:</strong> {employer.location}
                </li>
              )}
              {employer?.companySize && (
                <li>
                  <strong>Company Size:</strong> {employer.companySize}
                </li>
              )}
              {employer?.foundedYear && (
                <li>
                  <strong>Founded:</strong> {employer.foundedYear}
                </li>
              )}
              {employer?.website && (
                <li>
                  <strong>Website:</strong>{' '}
                  <a href={employer.website} target="_blank" rel="noreferrer">
                    {employer.website}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="cb-card p-4">
            <h6 className="fw-bold mb-3">Job Summary</h6>
            <dl className="row small mb-0">
              <dt className="col-5 text-muted">Category</dt>
              <dd className="col-7">{job.category}</dd>
              <dt className="col-5 text-muted">Experience</dt>
              <dd className="col-7">{formatEnumLabel(job.experienceLevel)}</dd>
              <dt className="col-5 text-muted">Work Mode</dt>
              <dd className="col-7">{formatEnumLabel(job.workMode)}</dd>
              <dt className="col-5 text-muted">Posted</dt>
              <dd className="col-7 mb-0">{formatDate(job.createdAt)}</dd>
            </dl>
          </div>
        </div>
      </div>

      {similarJobs.length > 0 && (
        <section className="mt-5">
          <h3 className="h4 cb-section-title mb-3">Similar Opportunities</h3>
          <div className="row g-3">
            {similarJobs.map((sim) => (
              <div key={sim.id} className="col-12 col-md-4">
                <JobCard job={sim} detailPathPrefix={detailPathPrefix} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
