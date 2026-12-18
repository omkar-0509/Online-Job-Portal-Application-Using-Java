import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';
import ErrorMessage from '../../components/ErrorMessage';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import employerService from '../../services/employerService';
import { validateEmployerProfileForm } from '../../utils/validation';

export default function EditCompanyProfilePage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { showSuccess, showError } = useNotification();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    companyName: '',
    industry: '',
    companySize: '',
    website: '',
    location: '',
    description: '',
    logoUrl: '',
    foundedYear: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await employerService.getMyProfile();
      setForm({
        fullName: data.fullName || '',
        phone: data.phone || '',
        companyName: data.companyName || '',
        industry: data.industry || '',
        companySize: data.companySize || '',
        website: data.website || '',
        location: data.location || '',
        description: data.description || '',
        logoUrl: data.logoUrl || '',
        foundedYear: data.foundedYear ?? '',
      });
    } catch (err) {
      setLoadError(err.message || 'Unable to load company profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateEmployerProfileForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await employerService.updateMyProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || null,
        companyName: form.companyName.trim(),
        industry: form.industry.trim() || null,
        companySize: form.companySize.trim() || null,
        website: form.website.trim() || null,
        location: form.location.trim() || null,
        description: form.description.trim() || null,
        logoUrl: form.logoUrl.trim() || null,
        foundedYear: form.foundedYear !== '' ? Number(form.foundedYear) : null,
      });
      await refreshUser();
      showSuccess('Company profile updated!');
      navigate('/employer/profile');
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      showError(err.message || 'Failed to save company profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading company form..." />;
  if (loadError) return <ErrorMessage message={loadError} onRetry={loadProfile} />;

  return (
    <div className="cb-card p-4 p-md-5">
      <h2 className="h4 fw-bold mb-1">Edit Company Profile</h2>
      <p className="text-muted small mb-4">
        Update your organization details displayed to job seekers.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-3">
          <div className="col-md-6">
            <FormInput label="Contact Full Name" name="fullName" value={form.fullName} onChange={handleChange} error={errors.fullName} required />
          </div>
          <div className="col-md-6">
            <FormInput label="Phone Number" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} />
          </div>
          <div className="col-md-6">
            <FormInput label="Company Name" name="companyName" value={form.companyName} onChange={handleChange} error={errors.companyName} required />
          </div>
          <div className="col-md-6">
            <FormInput label="Industry" name="industry" value={form.industry} onChange={handleChange} error={errors.industry} placeholder="Software & Cloud" />
          </div>
          <div className="col-md-4">
            <FormInput label="Company Size" name="companySize" value={form.companySize} onChange={handleChange} error={errors.companySize} placeholder="51-200" />
          </div>
          <div className="col-md-4">
            <FormInput label="Founded Year" name="foundedYear" type="number" value={form.foundedYear} onChange={handleChange} error={errors.foundedYear} placeholder="2018" />
          </div>
          <div className="col-md-4">
            <FormInput label="Location" name="location" value={form.location} onChange={handleChange} error={errors.location} placeholder="San Francisco, CA" />
          </div>
          <div className="col-md-6">
            <FormInput label="Website URL" name="website" value={form.website} onChange={handleChange} error={errors.website} placeholder="https://example.com" />
          </div>
          <div className="col-md-6">
            <FormInput label="Logo URL" name="logoUrl" value={form.logoUrl} onChange={handleChange} error={errors.logoUrl} placeholder="https://..." />
          </div>
          <div className="col-12">
            <FormInput label="Company Description" name="description" as="textarea" rows={4} value={form.description} onChange={handleChange} error={errors.description} />
          </div>
        </div>

        <div className="d-flex gap-2 mt-3">
          <button type="submit" className="btn btn-primary fw-semibold px-4" disabled={saving}>
            <FiSave className="me-1" /> {saving ? 'Saving...' : 'Save Company Profile'}
          </button>
          <button type="button" className="btn btn-light" onClick={() => navigate('/employer/profile')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
