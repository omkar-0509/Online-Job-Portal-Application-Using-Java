import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUpload } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import useNotification from '../../hooks/useNotification';
import resumeService from '../../services/resumeService';
import { validateResumeFile } from '../../utils/validation';

export default function UploadResumePage() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [primary, setPrimary] = useState(true);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setFileError(selected ? validateResumeFile(selected) : '');
    if (selected && !title) {
      setTitle(selected.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateResumeFile(file);
    if (err) {
      setFileError(err);
      return;
    }

    setUploading(true);
    try {
      await resumeService.uploadResume(file, title.trim(), primary);
      showSuccess('Resume uploaded successfully!');
      navigate('/job-seeker/resumes');
    } catch (apiErr) {
      showError(apiErr.message || 'Resume upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-7">
        <div className="cb-card p-4 p-md-5">
          <h2 className="h4 fw-bold mb-1">Upload Resume</h2>
          <p className="text-muted small mb-4">
            Supported formats: PDF, DOC, and DOCX (maximum 5 MB).
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <FormInput
              label="Resume Title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Java Backend Resume 2026"
              helperText="Optional label to identify different versions of your resume."
            />

            <div className="mb-3">
              <label htmlFor="resume-file" className="form-label small fw-medium">
                Resume File <span className="text-danger">*</span>
              </label>
              <input
                id="resume-file"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className={`form-control ${fileError ? 'is-invalid' : ''}`}
                onChange={handleFileChange}
              />
              {fileError && <div className="invalid-feedback d-block">{fileError}</div>}
            </div>

            <div className="form-check mb-4">
              <input
                id="set-primary-resume"
                type="checkbox"
                className="form-check-input"
                checked={primary}
                onChange={(e) => setPrimary(e.target.checked)}
              />
              <label htmlFor="set-primary-resume" className="form-check-label small fw-medium">
                Set as my primary resume for quick applications
              </label>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary fw-semibold px-4" disabled={uploading}>
                <FiUpload className="me-1" /> {uploading ? 'Uploading...' : 'Upload Resume'}
              </button>
              <Link to="/job-seeker/resumes" className="btn btn-light">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
