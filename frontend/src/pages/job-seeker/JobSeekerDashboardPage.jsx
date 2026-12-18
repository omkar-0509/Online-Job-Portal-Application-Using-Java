import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiEdit,
  FiFileText,
  FiStar,
  FiXCircle,
} from 'react-icons/fi';
import DashboardStatCard from '../../components/DashboardStatCard';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import JobCard from '../../components/JobCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import applicationService from '../../services/applicationService';
import jobSeekerService from '../../services/jobSeekerService';
import jobService from '../../services/jobService';
import { computeProfileCompletion, formatDate } from '../../utils/constants';

export default function JobSeekerDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profileData, appsPage, jobsPage] = await Promise.all([
        jobSeekerService.getMyProfile(),
        applicationService.getMyApplications({ page: 0, size: 50, sort: 'appliedAt,desc' }),
        jobService.searchJobs({ page: 0, size: 4, sort: 'createdAt,desc' }),
      ]);
      setProfile(profileData);
      setApplications(appsPage.content || []);
      setRecommendedJobs(jobsPage.content || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingSpinner text="Loading your workspace..." />;

  const completion = computeProfileCompletion(profile);
  const totalApps = applications.length;
  const pendingApps = applications.filter((a) =>
    ['APPLIED', 'UNDER_REVIEW'].includes(a.status)
  ).length;
  const shortlistedApps = applications.filter((a) =>
    ['SHORTLISTED', 'INTERVIEW', 'OFFERED'].includes(a.status)
  ).length;
  const rejectedApps = applications.filter((a) => a.status === 'REJECTED').length;

  return (
    <div className="d-flex flex-column gap-4">
      {error && <ErrorMessage message={error} onRetry={loadDashboard} />}

      {/* Profile Completion Banner */}
      <div className="cb-card p-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="flex-grow-1">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <h2 className="h5 fw-bold mb-0">
                Welcome back{profile?.fullName ? `, ${profile.fullName}` : ''}
              </h2>
              <span className="fw-bold text-primary small">{completion}% Complete</span>
            </div>
            <p className="text-muted small mb-2">
              {completion < 100
                ? 'Complete your skills, summary, and links to stand out to hiring teams.'
                : 'Your candidate profile is complete and ready for recruiters.'}
            </p>
            <div className="progress" style={{ height: 8 }}>
              <div
                className="progress-bar bg-primary"
                role="progressbar"
                style={{ width: `${completion}%` }}
                aria-valuenow={completion}
                aria-valuemin="0"
                aria-valuemax="100"
              />
            </div>
          </div>
          <div className="d-flex gap-2 flex-shrink-0">
            <Link to="/job-seeker/profile/edit" className="btn btn-outline-primary btn-sm fw-semibold">
              <FiEdit className="me-1" /> Edit Profile
            </Link>
            <Link to="/job-seeker/resumes/upload" className="btn btn-primary btn-sm fw-semibold">
              <FiFileText className="me-1" /> Upload Resume
            </Link>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3">
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Total Applications"
            value={totalApps}
            icon={FiBriefcase}
            iconBg="bg-primary-subtle text-primary"
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Pending Review"
            value={pendingApps}
            icon={FiClock}
            iconBg="bg-warning-subtle text-warning-emphasis"
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Shortlisted / Active"
            value={shortlistedApps}
            icon={FiStar}
            iconBg="bg-success-subtle text-success"
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Rejected"
            value={rejectedApps}
            icon={FiXCircle}
            iconBg="bg-danger-subtle text-danger"
          />
        </div>
      </div>

      {/* Recently Applied & Recent Activity */}
      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="cb-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Recently Applied Jobs</h5>
              <Link to="/job-seeker/applications" className="small text-primary fw-semibold">
                View All →
              </Link>
            </div>

            {applications.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="Start browsing open positions and submit your first application."
                action={
                  <Link to="/job-seeker/jobs" className="btn btn-primary btn-sm">
                    Browse Jobs
                  </Link>
                }
              />
            ) : (
              <div className="list-group list-group-flush">
                {applications.slice(0, 5).map((app) => (
                  <Link
                    key={app.id}
                    to={`/job-seeker/applications/${app.id}`}
                    className="list-group-item list-group-item-action px-0 d-flex align-items-center justify-content-between gap-3"
                  >
                    <div>
                      <div className="fw-semibold text-dark">{app.jobTitle}</div>
                      <div className="small text-muted">
                        {app.companyName} · Applied {formatDate(app.appliedAt)}
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="cb-card p-4 h-100">
            <h5 className="fw-bold mb-3">Recent Activity</h5>
            {applications.length === 0 ? (
              <p className="text-muted small mb-0">
                Your application status changes and resume activity will appear here.
              </p>
            ) : (
              <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                {applications.slice(0, 5).map((app) => (
                  <li key={app.id} className="d-flex align-items-start gap-2 small">
                    <FiCheckCircle className="text-primary mt-1 flex-shrink-0" size={15} />
                    <div>
                      <span className="fw-semibold">{app.jobTitle}</span> at{' '}
                      <span className="fw-medium">{app.companyName}</span> is currently{' '}
                      <StatusBadge status={app.status} />
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        Updated {formatDate(app.updatedAt || app.appliedAt)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Jobs */}
      <div>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold mb-0">Recommended Open Roles</h5>
          <Link to="/job-seeker/jobs" className="small text-primary fw-semibold">
            Explore More →
          </Link>
        </div>
        {recommendedJobs.length === 0 ? (
          <EmptyState title="No recommendations available" description="Check back soon for new postings." />
        ) : (
          <div className="row g-3">
            {recommendedJobs.map((job) => (
              <div key={job.id} className="col-12 col-md-6">
                <JobCard job={job} detailPathPrefix="/job-seeker/jobs" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
