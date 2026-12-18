import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiEdit, FiGlobe, FiMail, FiMapPin, FiPhone, FiUsers } from 'react-icons/fi';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import employerService from '../../services/employerService';

export default function CompanyProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await employerService.getMyProfile();
      setProfile(data);
    } catch (err) {
      setError(err.message || 'Unable to load company profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) return <LoadingSpinner text="Loading company profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadProfile} />;
  if (!profile) return null;

  return (
    <div className="cb-card p-4 p-md-5">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-4 mb-4 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
            <h2 className="h3 fw-bold mb-0">{profile.companyName}</h2>
            {profile.verified ? (
              <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill d-inline-flex align-items-center gap-1">
                <FiCheckCircle size={12} /> Verified
              </span>
            ) : (
              <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill">
                Pending Admin Verification
              </span>
            )}
          </div>
          <div className="text-primary fw-medium">{profile.industry || 'Add your industry'}</div>
        </div>

        <Link to="/employer/profile/edit" className="btn btn-primary fw-semibold">
          <FiEdit className="me-1" /> Edit Company Profile
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <h5 className="fw-bold mb-2">Company Overview</h5>
          <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
            {profile.description || 'No company description added yet.'}
          </p>

          <div className="row g-3">
            <div className="col-sm-4">
              <div className="p-3 rounded-3 bg-light">
                <div className="small text-muted fw-semibold">Location</div>
                <div className="fw-medium d-flex align-items-center gap-1 mt-1">
                  <FiMapPin size={14} className="text-primary" /> {profile.location || 'Not set'}
                </div>
              </div>
            </div>
            <div className="col-sm-4">
              <div className="p-3 rounded-3 bg-light">
                <div className="small text-muted fw-semibold">Company Size</div>
                <div className="fw-medium d-flex align-items-center gap-1 mt-1">
                  <FiUsers size={14} className="text-primary" /> {profile.companySize || 'Not set'}
                </div>
              </div>
            </div>
            <div className="col-sm-4">
              <div className="p-3 rounded-3 bg-light">
                <div className="small text-muted fw-semibold">Founded</div>
                <div className="fw-medium mt-1">{profile.foundedYear || 'Not set'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="bg-light rounded-4 p-4">
            <h6 className="fw-bold mb-3">Recruiter Contact</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <strong>Contact Name:</strong> {profile.fullName}
              </li>
              <li className="d-flex align-items-center gap-2">
                <FiMail className="text-primary" /> {profile.email}
              </li>
              <li className="d-flex align-items-center gap-2">
                <FiPhone className="text-primary" /> {profile.phone || 'Not provided'}
              </li>
              <li className="d-flex align-items-center gap-2">
                <FiGlobe className="text-primary" />
                {profile.website ? (
                  <a href={profile.website} target="_blank" rel="noreferrer">
                    {profile.website}
                  </a>
                ) : (
                  'Not provided'
                )}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
