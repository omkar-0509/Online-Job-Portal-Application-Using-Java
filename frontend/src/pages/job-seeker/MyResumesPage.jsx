import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiDownload, FiFileText, FiStar, FiTrash2, FiUpload } from 'react-icons/fi';
import ConfirmationModal from '../../components/ConfirmationModal';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import useNotification from '../../hooks/useNotification';
import resumeService from '../../services/resumeService';
import { formatDate, formatFileSize } from '../../utils/constants';
import { triggerBlobDownload } from '../../utils/download';

export default function MyResumesPage() {
  const { showSuccess, showError } = useNotification();

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [settingPrimaryId, setSettingPrimaryId] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadResumes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await resumeService.getMyResumes();
      setResumes(data || []);
    } catch (err) {
      setError(err.message || 'Unable to load your resumes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const handleSetPrimary = async (resumeId) => {
    setSettingPrimaryId(resumeId);
    try {
      await resumeService.setPrimaryResume(resumeId);
      showSuccess('Primary resume updated.');
      loadResumes();
    } catch (err) {
      showError(err.message || 'Unable to set primary resume.');
    } finally {
      setSettingPrimaryId(null);
    }
  };

  const handleDownload = async (resume) => {
    try {
      const response = await resumeService.downloadResume(resume.id);
      triggerBlobDownload(response, resume.fileName);
    } catch (err) {
      showError(err.message || 'Unable to download resume.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setProcessing(true);
    try {
      await resumeService.deleteResume(deleteTarget.id);
      setResumes((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showSuccess('Resume deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showError(err.message || 'Failed to delete resume.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">My Resumes</h2>
          <p className="text-muted small mb-0">
            Manage uploaded resumes and select your primary CV for applications.
          </p>
        </div>
        <Link to="/job-seeker/resumes/upload" className="btn btn-primary btn-sm fw-semibold">
          <FiUpload className="me-1" /> Upload New Resume
        </Link>
      </div>

      {error && <ErrorMessage message={error} onRetry={loadResumes} />}

      {loading ? (
        <LoadingSpinner text="Loading resumes..." />
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No resumes uploaded yet"
          description="Upload a PDF, DOC, or DOCX resume to attach when applying for roles."
          action={
            <Link to="/job-seeker/resumes/upload" className="btn btn-primary btn-sm">
              Upload Resume
            </Link>
          }
        />
      ) : (
        <div className="row g-3">
          {resumes.map((resume) => (
            <div key={resume.id} className="col-12 col-md-6">
              <div className="cb-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <FiFileText className="text-primary" size={20} />
                      <h6 className="fw-bold mb-0">{resume.title}</h6>
                    </div>
                    {resume.primary && (
                      <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="small text-muted mb-1">{resume.fileName}</div>
                  <div className="small text-muted">
                    {formatFileSize(resume.fileSize)} · Uploaded {formatDate(resume.createdAt)}
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleDownload(resume)}
                  >
                    <FiDownload size={14} className="me-1" /> Download
                  </button>
                  {!resume.primary && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => handleSetPrimary(resume.id)}
                      disabled={settingPrimaryId === resume.id}
                    >
                      <FiStar size={14} className="me-1" /> Set Primary
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm ms-auto"
                    onClick={() => setDeleteTarget(resume)}
                  >
                    <FiTrash2 size={14} className="me-1" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title="Delete Resume"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete Resume"
        loading={processing}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
