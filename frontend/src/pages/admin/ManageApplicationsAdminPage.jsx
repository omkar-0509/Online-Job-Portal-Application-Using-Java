import { useCallback, useEffect, useState } from 'react';
import { FiBriefcase, FiFileText, FiInfo } from 'react-icons/fi';
import DashboardStatCard from '../../components/DashboardStatCard';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import adminService from '../../services/adminService';

export default function ManageApplicationsAdminPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message || 'Unable to load application statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  if (loading) return <LoadingSpinner text="Loading application overview..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadSummary} />;

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h2 className="h4 fw-bold mb-1">Platform Applications Overview</h2>
        <p className="text-muted small mb-0">Aggregate application volume across the portal.</p>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <DashboardStatCard
            title="Total Applications"
            value={summary?.totalApplications}
            icon={FiFileText}
          />
        </div>
        <div className="col-md-4">
          <DashboardStatCard
            title="Total Jobs"
            value={summary?.totalJobs}
            icon={FiBriefcase}
            iconBg="bg-info-subtle text-info-emphasis"
          />
        </div>
        <div className="col-md-4">
          <DashboardStatCard
            title="Open Jobs"
            value={summary?.openJobs}
            icon={FiBriefcase}
            iconBg="bg-success-subtle text-success"
          />
        </div>
      </div>

      <div className="cb-card p-4">
        <div className="alert alert-info d-flex align-items-start gap-2 mb-0">
          <FiInfo className="mt-1 flex-shrink-0" size={18} />
          <div className="small">
            <strong>Phase 1 API Scope Notice:</strong> The Phase 1 backend exposes aggregate application counts via{' '}
            <code>GET /api/v1/admin/dashboard</code>, while per-job application lists and status updates are scoped to Employers (
            <code>/api/v1/employer/jobs/&#123;jobId&#125;/applications</code>). Global admin application listing can be added in a future backend update if required.
          </div>
        </div>
      </div>
    </div>
  );
}
