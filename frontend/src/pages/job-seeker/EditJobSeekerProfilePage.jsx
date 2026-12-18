import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';
import ErrorMessage from '../../components/ErrorMessage';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import jobSeekerService from '../../services/jobSeekerService';
import { validateJobSeekerProfileForm } from '../../utils/validation';

export default function EditJobSeekerProfilePage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { showSuccess, showError } = useNotification();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    headline: '',
    bio: '',
    location: '',
    skills: '',
    experienceYears: 0,
    education: '',
    currentTitle: '',
    expectedSalary: '',
    portfolioUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    openToWork: true,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await jobSeekerService.getMyProfile();
      setForm({
        fullName: data.fullName || '',
        phone: data.phone || '',
        headline: data.headline || '',
        bio: data.bio || '',
        location: data.location || '',
        skills: data.skills || '',
        experienceYears: data.experienceYears ?? 0,
        education: data.education || '',
        currentTitle: data.currentTitle || '',
        expectedSalary: data.expectedSalary ?? '',
        portfolioUrl: data.portfolioUrl || '',
        linkedinUrl: data.linkedinUrl || '',
        githubUrl: data.githubUrl || '',
        openToWork: Boolean(data.openToWork),
      });
    } catch (err) {
      setLoadError(err.message || 'Unable to load profile for editing.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateJobSeekerProfileForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await jobSeekerService.updateMyProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || null,
        headline: form.headline.trim() || null,
        bio: form.bio.trim() || null,
        location: form.location.trim() || null,
        skills: form.skills.trim() || null,
        experienceYears: form.experienceYears !== '' ? Number(form.experienceYears) : 0,
        education: form.education.trim() || null,
        currentTitle: form.currentTitle.trim() || null,
        expectedSalary: form.expectedSalary !== '' ? Number(form.expectedSalary) : null,
        portfolioUrl: form.portfolioUrl.trim() || null,
        linkedinUrl: form.linkedinUrl.trim() || null,
        githubUrl: form.githubUrl.trim() || null,
        openToWork: form.openToWork,
      });
      await refreshUser();
      showSuccess('Profile updated successfully!');
      navigate('/job-seeker/profile');
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      showError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading profile form..." />;
  if (loadError) return <ErrorMessage message={loadError} onRetry={loadProfile} />;

  return (
    <div className="cb-card p-4 p-md-5">
      <h2 className="h4 fw-bold mb-1">Edit Job Seeker Profile</h2>
      <p className="text-muted small mb-4">
        Keep your experience, skills, and links updated for employers reviewing your applications.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-3">
          <div className="col-md-6">
            <FormInput label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} error={errors.fullName} required />
          </div>
          <div className="col-md-6">
            <FormInput label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} />
          </div>
          <div className="col-md-6">
            <FormInput label="Professional Headline" name="headline" value={form.headline} onChange={handleChange} error={errors.headline} placeholder="Senior Java Backend Engineer" />
          </div>
          <div className="col-md-6">
            <FormInput label="Location" name="location" value={form.location} onChange={handleChange} error={errors.location} placeholder="Austin, TX or Remote" />
          </div>
          <div className="col-md-6">
            <FormInput label="Current Job Title" name="currentTitle" value={form.currentTitle} onChange={handleChange} error={errors.currentTitle} />
          </div>
          <div className="col-md-3">
            <FormInput label="Experience (Years)" name="experienceYears" type="number" min="0" value={form.experienceYears} onChange={handleChange} error={errors.experienceYears} />
          </div>
          <div className="col-md-3">
            <FormInput label="Expected Salary" name="expectedSalary" type="number" min="0" value={form.expectedSalary} onChange={handleChange} error={errors.expectedSalary} />
          </div>
          <div className="col-12">
            <FormInput label="Skills (comma-separated)" name="skills" value={form.skills} onChange={handleChange} error={errors.skills} placeholder="Java, Spring Boot, MySQL, React, Docker" />
          </div>
          <div className="col-12">
            <FormInput label="Education" name="education" value={form.education} onChange={handleChange} error={errors.education} placeholder="B.S. Computer Science" />
          </div>
          <div className="col-12">
            <FormInput label="Professional Bio" name="bio" as="textarea" rows={4} value={form.bio} onChange={handleChange} error={errors.bio} />
          </div>
          <div className="col-md-4">
            <FormInput label="Portfolio URL" name="portfolioUrl" value={form.portfolioUrl} onChange={handleChange} error={errors.portfolioUrl} placeholder="https://..." />
          </div>
          <div className="col-md-4">
            <FormInput label="LinkedIn URL" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} error={errors.linkedinUrl} placeholder="https://linkedin.com/in/..." />
          </div>
          <div className="col-md-4">
            <FormInput label="GitHub URL" name="githubUrl" value={form.githubUrl} onChange={handleChange} error={errors.githubUrl} placeholder="https://github.com/..." />
          </div>
          <div className="col-12">
            <div className="form-check form-switch">
              <input
                id="openToWork"
                name="openToWork"
                type="checkbox"
                className="form-check-input"
                checked={form.openToWork}
                onChange={handleChange}
              />
              <label htmlFor="openToWork" className="form-check-label fw-medium">
                Actively open to work opportunities
              </label>
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="btn btn-primary fw-semibold px-4" disabled={saving}>
            <FiSave className="me-1" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" className="btn btn-light" onClick={() => navigate('/job-seeker/profile')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
