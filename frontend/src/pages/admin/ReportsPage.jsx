import { useCallback, useEffect, useState } from 'react';
import { FiBarChart2, FiBriefcase, FiCheckCircle, FiFileText, FiUsers } from 'react-icons/fi';
import DashboardStatCard from '../../components/DashboardStatCard';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import adminService from '../../services/adminService';

function DistributionBar({ label, count, total, colorClass = 'bg-primary' }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between small mb-1">
        <span className="fw-medium">{label}</span>
        <span className="text-muted">
          {count} ({pct}%)
        </span>
      </div>
      <div className="progress" style={{ height: 10 }}>
        <div
          className={`progress-bar ${colorClass}`}
          role="progressbar"
          style={{ width: `${pct}%` }}
          aria-valuenow={pct}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashboardData, jobsPage] = await Promise.all([
        adminService.getDashboardSummary(),
        adminService.getAllJobs({ page: 0, size: 100 }),
      ]);
      setSummary(dashboardData);
      setJobs(jobsPage.content || []);
    } catch (err) {
      setError(err.message || 'Unable to load reports and statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (loading) return <LoadingSpinner text="Generating statistics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadReports} />;

  const statusCounts = jobs.reduce((acc, j) => {
    acc[j.status] = (acc[j.status] || 0) + 1;
    return acc;
  }, {});

  const workModeCounts = jobs.reduce((acc, j) => {
    acc[j.workMode] = (acc[j.workMode] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h2 className="h4 fw-bold mb-1">Reports &amp; Platform Statistics</h2>
        <p className="text-muted small mb-0">Live metrics derived from users, employers, job postings, and applications.</p>
      </div>

      <div className="row g-3">
        <div className="col-6 col-xl-3">
          <DashboardStatCard title="Total Users" value={summary?.totalUsers} icon={FiUsers} />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Verified Employers"
            value={summary?.verifiedEmployers}
            icon={FiCheckCircle}
            iconBg="bg-success-subtle text-success"
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Open / Total Jobs"
            value={`${summary?.openJobs ?? 0} / ${summary?.totalJobs ?? 0}`}
            icon={FiBriefcase}
          />
        </div>
        <div className="col-6 col-xl-3">
          <DashboardStatCard
            title="Applications"
            value={summary?.totalApplications}
            icon={FiFileText}
            iconBg="bg-info-subtle text-info-emphasis"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="cb-card p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FiBarChart2 className="text-primary" /> User &amp; Employer Breakdown
            </h5>
            <DistributionBar
              label="Job Seekers"
              count={summary?.totalJobSeekers || 0}
              total={summary?.totalUsers || 0}
              colorClass="bg-primary"
            />
            <DistributionBar
              label="Employers"
              count={summary?.totalEmployers || 0}
              total={summary?.totalUsers || 0}
              colorClass="bg-info"
            />
            <DistributionBar
              label="Verified Employers"
              count={summary?.verifiedEmployers || 0}
              total={summary?.totalEmployers || 0}
              colorClass="bg-success"
            />
            <DistributionBar
              label="Pending Employer Verification"
              count={summary?.pendingVerificationEmployers || 0}
              total={summary?.totalEmployers || 0}
              colorClass="bg-warning"
            />
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="cb-card p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FiBarChart2 className="text-primary" /> Job Status &amp; Work Mode Breakdown
            </h5>
            <DistributionBar label="Open Jobs" count={statusCounts.OPEN || 0} total={jobs.length} colorClass="bg-success" />
            <DistributionBar label="Draft / Paused" count={(statusCounts.DRAFT || 0) + (statusCounts.PAUSED || 0)} total={jobs.length} colorClass="bg-warning" />
            <DistributionBar label="Closed Jobs" count={statusCounts.CLOSED || 0} total={jobs.length} colorClass="bg-danger" />
            <hr />
            <DistributionBar label="Remote Roles" count={workModeCounts.REMOTE || 0} total={jobs.length} colorClass="bg-primary" />
            <DistributionBar label="Hybrid Roles" count={workModeCounts.HYBRID || 0} total={jobs.length} colorClass="bg-info" />
            <DistributionBar label="On-site Roles" count={workModeCounts.ONSITE || 0} total={jobs.length} colorClass="bg-secondary" />
          </div>
        </div>
      </div>
    </div>
  );
}
