import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase,
  FiCheckCircle,
  FiFileText,
  FiMail,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi';
import DashboardStatCard from '../../components/DashboardStatCard';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import adminService from '../../services/adminService';
import { formatDate } from '../../utils/constants';

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashboardData, usersPage, jobsPage] = await Promise.all([
        adminService.getDashboardSummary(),
        adminService.getUsers({ page: 0, size: 5, sort: 'createdAt,desc' }),
        adminService.getAllJobs({ page: 0, size: 5, sort: 'createdAt,desc' }),
      ]);
      setSummary(dashboardData);
      setRecentUsers(usersPage.content || []);
      setRecentJobs(jobsPage.content || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (loading) return <LoadingSpinner text="Loading platform overview..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadOverview} />;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="row g-3">
        <div className="col-6 col-xl-4">
          <DashboardStatCard title="Total Users" value={summary?.totalUsers} icon={FiUsers} />
        </div>
        <div className="col-6 col-xl-4">
          <DashboardStatCard
            title="Job Seekers"
            value={summary?.totalJobSeekers}
            icon={FiUserCheck}
            iconBg="bg-info-subtle text-info-emphasis"
          />
        </div>
        <div className="col-6 col-xl-4">
          <DashboardStatCard
            title="Employers"
            value={summary?.totalEmployers}
            subtitle={`${summary?.verifiedEmployers ?? 0} verified · ${summary?.pendingVerificationEmployers ?? 0} pending`}
            icon={FiCheckCircle}
            iconBg="bg-success-subtle text-success"
          />
        </div>
        <div className="col-6 col-xl-4">
          <DashboardStatCard
            title="Total Jobs"
            value={summary?.totalJobs}
            subtitle={`${summary?.openJobs ?? 0} currently open`}
            icon={FiBriefcase}
          />
        </div>
        <div className="col-6 col-xl-4">
          <DashboardStatCard
            title="Total Applications"
            value={summary?.totalApplications}
            icon={FiFileText}
            iconBg="bg-primary-subtle text-primary"
          />
        </div>
        <div className="col-6 col-xl-4">
          <DashboardStatCard
            title="New Contact Messages"
            value={summary?.newContactMessages}
            icon={FiMail}
            iconBg="bg-warning-subtle text-warning-emphasis"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-6">
          <div className="cb-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Recent Registrations</h5>
              <Link to="/admin/users" className="small text-primary fw-semibold">
                Manage Users →
              </Link>
            </div>
            {recentUsers.length === 0 ? (
              <p className="text-muted small mb-0">No user registrations found.</p>
            ) : (
              <div className="list-group list-group-flush">
                {recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="list-group-item px-0 d-flex align-items-center justify-content-between gap-2"
                  >
                    <div>
                      <div className="fw-semibold">{user.fullName}</div>
                      <div className="small text-muted">
                        {user.email} · {user.role} · {formatDate(user.createdAt)}
                      </div>
                    </div>
                    <StatusBadge status={user.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-xl-6">
          <div className="cb-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Recent Job Postings</h5>
              <Link to="/admin/jobs" className="small text-primary fw-semibold">
                Manage Jobs →
              </Link>
            </div>
            {recentJobs.length === 0 ? (
              <p className="text-muted small mb-0">No job postings found.</p>
            ) : (
              <div className="list-group list-group-flush">
                {recentJobs.map((job) => (
                  <div
                    key={job.id}
                    className="list-group-item px-0 d-flex align-items-center justify-content-between gap-2"
                  >
                    <div>
                      <div className="fw-semibold">{job.title}</div>
                      <div className="small text-muted">
                        {job.companyName} · {job.location} · {formatDate(job.createdAt)}
                      </div>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
