import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit, FiExternalLink, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import jobSeekerService from '../../services/jobSeekerService';
import { formatSalaryRange } from '../../utils/constants';

export default function JobSeekerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await jobSeekerService.getMyProfile();
      setProfile(data);
    } catch (err) {
      setError(err.message || 'Unable to load your profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) return <LoadingSpinner text="Loading profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadProfile} />;
  if (!profile) return null;

  const skills = (profile.skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="cb-card p-4 p-md-5">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-4 mb-4 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h2 className="h3 fw-bold mb-0">{profile.fullName}</h2>
              <span
                className={`badge rounded-pill ${
                  profile.openToWork ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'
                }`}
              >
                {profile.openToWork ? 'Open to Work' : 'Not Actively Looking'}
              </span>
            </div>
            <div className="text-primary fw-medium">
              {profile.headline || profile.currentTitle || 'Add a professional headline'}
            </div>
          </div>

          <Link to="/job-seeker/profile/edit" className="btn btn-primary fw-semibold">
            <FiEdit className="me-1" /> Edit Profile
          </Link>
        </div>

        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="mb-4">
              <h5 className="fw-bold mb-2">Professional Summary</h5>
              <p className="text-secondary mb-0" style={{ whiteSpace: 'pre-line' }}>
                {profile.bio || 'No professional bio added yet.'}
              </p>
            </div>

            <div className="mb-4">
              <h5 className="fw-bold mb-2">Experience &amp; Education</h5>
              <div className="row g-3">
                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <div className="small text-muted fw-semibold">Current Role</div>
                    <div className="fw-medium">{profile.currentTitle || 'Not specified'}</div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <div className="small text-muted fw-semibold">Total Experience</div>
                    <div className="fw-medium">{profile.experienceYears ?? 0} year(s)</div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="p-3 rounded-3 bg-light">
                    <div className="small text-muted fw-semibold">Education</div>
                    <div className="fw-medium">{profile.education || 'Not specified'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h5 className="fw-bold mb-2">Skills</h5>
              {skills.length === 0 ? (
                <p className="text-muted small mb-0">No skills added yet.</p>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span key={skill} className="cb-chip cb-chip-primary">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="bg-light rounded-4 p-4">
              <h6 className="fw-bold mb-3">Contact &amp; Preferences</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-4">
                <li className="d-flex align-items-center gap-2">
                  <FiMail className="text-primary" /> {profile.email}
                </li>
                <li className="d-flex align-items-center gap-2">
                  <FiPhone className="text-primary" /> {profile.phone || 'Not provided'}
                </li>
                <li className="d-flex align-items-center gap-2">
                  <FiMapPin className="text-primary" /> {profile.location || 'Not provided'}
                </li>
              </ul>

              <div className="mb-4">
                <div className="small text-muted fw-semibold">Expected Salary</div>
                <div className="fw-bold">
                  {profile.expectedSalary != null
                    ? formatSalaryRange(profile.expectedSalary, null)
                    : 'Not specified'}
                </div>
              </div>

              <h6 className="fw-bold mb-2">Links</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                {[
                  { label: 'Portfolio', url: profile.portfolioUrl },
                  { label: 'LinkedIn', url: profile.linkedinUrl },
                  { label: 'GitHub', url: profile.githubUrl },
                ].map((item) => (
                  <li key={item.label}>
                    <strong>{item.label}:</strong>{' '}
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1">
                        Open <FiExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="text-muted">Not added</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
