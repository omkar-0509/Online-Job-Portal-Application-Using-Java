import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBookmark, FiMapPin, FiTrash2 } from 'react-icons/fi';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import useNotification from '../../hooks/useNotification';
import savedJobService from '../../services/savedJobService';
import { formatDate } from '../../utils/constants';

export default function SavedJobsPage() {
  const { showSuccess, showError } = useNotification();
  const [savedPage, setSavedPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState('');

  const loadSavedJobs = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await savedJobService.getMySavedJobs({ page: targetPage, size: 8, sort: 'createdAt,desc' });
      setSavedPage(data);
    } catch (err) {
      setError(err.message || 'Unable to load saved jobs.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadSavedJobs(page);
  }, [loadSavedJobs, page]);

  const handleRemove = async (jobId) => {
    setRemovingId(jobId);
    try {
      await savedJobService.unsaveJob(jobId);
      showSuccess('Job removed from saved list.');
      loadSavedJobs(page);
    } catch (err) {
      showError(err.message || 'Unable to remove saved job.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Saved Jobs</h2>
        <p className="text-muted small mb-0">
          Revisit bookmarked opportunities and apply whenever you are ready.
        </p>
      </div>

      {error && <ErrorMessage message={error} onRetry={() => loadSavedJobs(page)} />}

      {loading ? (
        <LoadingSpinner text="Loading saved jobs..." />
      ) : !savedPage.content || savedPage.content.length === 0 ? (
        <EmptyState
          icon={FiBookmark}
          title="No saved jobs yet"
          description="Bookmark interesting jobs while browsing so you can review and apply later."
          action={
            <Link to="/job-seeker/jobs" className="btn btn-primary btn-sm">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <>
          <div className="row g-3">
            {savedPage.content.map((item) => (
              <div key={item.id} className="col-12 col-md-6">
                <div className="cb-card p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="small text-primary fw-semibold mb-1">{item.companyName}</div>
                    <h5 className="fw-bold mb-2">
                      <Link to={`/job-seeker/jobs/${item.jobId}`} className="text-dark">
                        {item.jobTitle}
                      </Link>
                    </h5>
                    <div className="d-flex flex-wrap gap-3 small text-muted mb-2">
                      <span className="d-inline-flex align-items-center gap-1">
                        <FiMapPin size={14} /> {item.location}
                      </span>
                      <span className="cb-chip">{item.category}</span>
                    </div>
                    <div className="small text-muted">Saved on {formatDate(item.savedAt)}</div>
                  </div>

                  <div className="d-flex gap-2 mt-3 pt-3 border-top">
                    <Link to={`/job-seeker/jobs/${item.jobId}`} className="btn btn-primary btn-sm fw-semibold">
                      View Job
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm ms-auto"
                      onClick={() => handleRemove(item.jobId)}
                      disabled={removingId === item.jobId}
                    >
                      <FiTrash2 size={14} className="me-1" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={savedPage.page}
            totalPages={savedPage.totalPages}
            totalElements={savedPage.totalElements}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
