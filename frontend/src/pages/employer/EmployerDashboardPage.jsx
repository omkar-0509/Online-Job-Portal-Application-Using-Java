import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiCheckCircle, FiPlusCircle, FiUsers, FiXCircle } from 'react-icons/fi';
import DashboardStatCard from '../../components/DashboardStatCard';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import employerService from '../../services/employerService';
import { formatDate } from '../../utils/constants';

export default function EmployerDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profileData, jobsPage] = await Promise.all([
        employerService.getMyProfile(),
        employerService.getMyJobs({ page: 0, size: 50, sort: 'createdAt,desc' }),
      ]);
      setProfile(profileData);
      const jobList = jobsPage.content || [];
      setJobs(jobList);

      const appResponses = await Promise.allSettled(
        jobList.slice(0, 5).map((j) =>
          employerService.getApplicationsForJob(j.id, { page: 0, size: 20, sort: 'appliedAt,desc' })
        )
      );
      const combined = appResponses
        .filter((r) => r.status === 'fulfilled')
        .flatMap((r) => r.value.content || [])
        .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
      setRecentApplications(combined);
    } catch (err) {
      setError(err.message || 'Unable to load employer dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingSpinner text="Loading employer workspace..." />;

  const totalJobs = jobs.length;
  const openJobs = jobs.filter((j) => j.status === 'OPEN').length;
  const closedJobs = jobs.filter((j) => j.status === 'CLOSED').length;
  const totalApplicants = recentApplications.length;

  return (
    <div className="d-flex flex-column gap-4">
      {error && <ErrorMessage message={error} onRetry={loadDashboard} />}

      <div className="cb-card p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <h2 className="h4 fw-bold mb-0">{profile?.companyName || 'Employer Dashboard'}</h2>
            <StatusBadge
              status={profile?.verified ? 'VERIFIED' : 'INACTIVE'}
              label={profile?.verified ? 'Verified Company' : 'Pending Verification'}
            />
          </div>
          <p className="text-muted small mb-0">
            Publish openings, manage active listings, and evaluate incoming candidates.
          </p>
        </div>
        <Link to="/employer/post-job" className="btn btn-primary fw-semibold flex-shrink-0">
          <FiPlusCircle className="me-1" /> Post New Job
        </Link>
      </div>

      <div className="row g-3">
        <div className="col-6 col-xl-3">
          <DashboardStatCard title="Total Posted Jobs" value={totalJobs} icon={FiBriefcase} />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Active Jobs"
            value={openJobs}
            icon={FiCheckCircle}
            iconBg="bg-success-subtle text-success"
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Closed Jobs"
            value={closedJobs}
            icon={FiXCircle}
            iconBg="bg-danger-subtle text-danger"
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Recent Applicants"
            value={totalApplicants}
            subtitle="Across top 5 recent jobs"
            icon={FiUsers}
            iconBg="bg-info-subtle text-info-emphasis"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-6">
          <div className="cb-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Recent Applications</h5>
              <Link to="/employer/applicants" className="small text-primary fw-semibold">
                View All →
              </Link>
            </div>
            {recentApplications.length === 0 ? (
              <EmptyState
                title="No applications received yet"
                description="Applications submitted to your open jobs will appear here."
              />
            ) : (
              <div className="list-group list-group-flush">
                {recentApplications.slice(0, 6).map((app) => (
                  <Link
                    key={app.id}
                    to={`/employer/applicants/${app.id}?jobId=${app.jobId}`}
                    className="list-group-item list-group-item-action px-0 d-flex align-items-center justify-content-between gap-2"
                  >
                    <div>
                      <div className="fw-semibold text-dark">{app.applicantName}</div>
                      <div className="small text-muted">
                        {app.jobTitle} · {formatDate(app.appliedAt)}
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-xl-6">
          <div className="cb-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Recent Job Activity</h5>
              <Link to="/employer/manage-jobs" className="small text-primary fw-semibold">
                Manage Jobs →
              </Link>
            </div>
            {jobs.length === 0 ? (
              <EmptyState
                title="No jobs posted yet"
                description="Create your first job listing to start receiving applications."
                action={
                  <Link to="/employer/post-job" className="btn btn-primary btn-sm">
                    Post New Job
                  </Link>
                }
              />
            ) : (
              <div className="list-group list-group-flush">
                {jobs.slice(0, 6).map((job) => (
                  <Link
                    key={job.id}
                    to={`/employer/jobs/${job.id}`}
                    className="list-group-item list-group-item-action px-0 d-flex align-items-center justify-content-between gap-2"
                  >
                    <div>
                      <div className="fw-semibold text-dark">{job.title}</div>
                      <div className="small text-muted">
                        {job.location} · Updated {formatDate(job.updatedAt || job.createdAt)}
                      </div>
                    </div>
                    <StatusBadge status={job.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
