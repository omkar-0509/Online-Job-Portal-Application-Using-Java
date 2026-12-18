import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import FilterPanel from '../../components/FilterPanel';
import JobCard from '../../components/JobCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import jobService from '../../services/jobService';
import savedJobService from '../../services/savedJobService';
import { USER_ROLES } from '../../utils/constants';

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Newest First' },
  { value: 'createdAt,asc', label: 'Oldest First' },
  { value: 'maxSalary,desc', label: 'Highest Salary' },
  { value: 'title,asc', label: 'Relevance / Title (A-Z)' },
];

export default function FindJobsPage({ detailPathPrefix = '/jobs' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, role } = useAuth();
  const { showSuccess, showError } = useNotification();

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    jobType: searchParams.get('jobType') || '',
    workMode: searchParams.get('workMode') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    minSalary: searchParams.get('minSalary') || '',
    maxSalary: searchParams.get('maxSalary') || '',
  });
  const [sort, setSort] = useState(searchParams.get('sort') || 'createdAt,desc');
  const [page, setPage] = useState(Number(searchParams.get('page') || 0));

  const [jobsPage, setJobsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await jobService.searchJobs({
        keyword: searchParams.get('keyword') || '',
        location: searchParams.get('location') || '',
        category: searchParams.get('category') || '',
        jobType: searchParams.get('jobType') || '',
        workMode: searchParams.get('workMode') || '',
        experienceLevel: searchParams.get('experienceLevel') || '',
        minSalary: searchParams.get('minSalary') || '',
        maxSalary: searchParams.get('maxSalary') || '',
        sort: searchParams.get('sort') || 'createdAt,desc',
        page: Number(searchParams.get('page') || 0),
        size: 9,
      });
      setJobsPage(data);
    } catch (err) {
      setError(err.message || 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    setKeyword(searchParams.get('keyword') || '');
    setLocation(searchParams.get('location') || '');
    setFilters({
      category: searchParams.get('category') || '',
      jobType: searchParams.get('jobType') || '',
      workMode: searchParams.get('workMode') || '',
      experienceLevel: searchParams.get('experienceLevel') || '',
      minSalary: searchParams.get('minSalary') || '',
      maxSalary: searchParams.get('maxSalary') || '',
    });
    setSort(searchParams.get('sort') || 'createdAt,desc');
    setPage(Number(searchParams.get('page') || 0));
  }, [searchParams]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    const loadSaved = async () => {
      if (!isAuthenticated || role !== USER_ROLES.JOB_SEEKER) return;
      try {
        const res = await savedJobService.getMySavedJobs({ page: 0, size: 100 });
        setSavedJobIds(new Set((res.content || []).map((item) => item.jobId)));
      } catch {
        // Non-blocking for search view
      }
    };
    loadSaved();
  }, [isAuthenticated, role]);

  const applyQueryParams = (nextFilters, nextPage = 0, nextSort = sort, nextKw = keyword, nextLoc = location) => {
    const params = new URLSearchParams();
    if (nextKw?.trim()) params.set('keyword', nextKw.trim());
    if (nextLoc?.trim()) params.set('location', nextLoc.trim());
    Object.entries(nextFilters).forEach(([k, v]) => {
      if (v !== '' && v != null) params.set(k, String(v));
    });
    if (nextSort) params.set('sort', nextSort);
    if (nextPage > 0) params.set('page', String(nextPage));
    setPage(nextPage);
    setSearchParams(params);
  };

  const handleFilterChange = (updated) => {
    setFilters(updated);
    applyQueryParams(updated, 0);
  };

  const handleClearFilters = () => {
    const cleared = {
      category: '',
      jobType: '',
      workMode: '',
      experienceLevel: '',
      minSalary: '',
      maxSalary: '',
    };
    setKeyword('');
    setLocation('');
    setFilters(cleared);
    setSort('createdAt,desc');
    setPage(0);
    setSearchParams({});
  };

  const handleSaveToggle = async (job) => {
    if (!isAuthenticated || role !== USER_ROLES.JOB_SEEKER) return;
    setSavingId(job.id);
    try {
      if (savedJobIds.has(job.id)) {
        await savedJobService.unsaveJob(job.id);
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          next.delete(job.id);
          return next;
        });
        showSuccess('Removed from saved jobs.');
      } else {
        await savedJobService.saveJob(job.id);
        setSavedJobIds((prev) => new Set(prev).add(job.id));
        showSuccess('Job saved to your list.');
      }
    } catch (err) {
      showError(err.message || 'Unable to update saved job.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="mb-4">
        <h1 className="h2 cb-section-title mb-2">Find Open Positions</h1>
        <p className="text-muted mb-3">
          Search verified opportunities by skills, role, location, compensation, and work mode.
        </p>
        <SearchBar
          keyword={keyword}
          location={location}
          onKeywordChange={setKeyword}
          onLocationChange={setLocation}
          onSubmit={() => applyQueryParams(filters, 0)}
          compact
        />
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-3">
          <FilterPanel
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />
        </div>

        <div className="col-12 col-lg-9">
          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
            <div className="small text-muted">
              Showing <span className="fw-semibold text-dark">{jobsPage.content?.length || 0}</span> of{' '}
              <span className="fw-semibold text-dark">{jobsPage.totalElements || 0}</span> matching open jobs
            </div>
            <div className="d-flex align-items-center gap-2">
              <label htmlFor="job-sort" className="small text-muted mb-0 text-nowrap">
                Sort by:
              </label>
              <select
                id="job-sort"
                className="form-select form-select-sm"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  applyQueryParams(filters, 0, e.target.value);
                }}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchJobs} />}

          {loading ? (
            <LoadingSpinner text="Searching jobs..." />
          ) : !jobsPage.content || jobsPage.content.length === 0 ? (
            <EmptyState
              title="No matching jobs found"
              description="Try broadening your keyword, removing salary filters, or resetting all filters."
              action={
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleClearFilters}>
                  Reset All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="row g-3">
                {jobsPage.content.map((job) => (
                  <div key={job.id} className="col-12 col-md-6">
                    <JobCard
                      job={job}
                      detailPathPrefix={detailPathPrefix}
                      onSaveToggle={role === USER_ROLES.JOB_SEEKER ? handleSaveToggle : undefined}
                      isSaved={savedJobIds.has(job.id)}
                      saving={savingId === job.id}
                    />
                  </div>
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={jobsPage.totalPages}
                totalElements={jobsPage.totalElements}
                onPageChange={(nextPage) => applyQueryParams(filters, nextPage)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
