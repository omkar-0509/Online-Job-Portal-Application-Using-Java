import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { FiBriefcase, FiUser, FiUserPlus } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import { getDashboardHomeByRole, USER_ROLES } from '../../utils/constants';
import { validateRegistrationForm } from '../../utils/validation';

const INITIAL_STATE = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  headline: '',
  location: '',
  companyName: '',
  industry: '',
  website: '',
};

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get('role') === USER_ROLES.EMPLOYER ? USER_ROLES.EMPLOYER : USER_ROLES.JOB_SEEKER;

  const { isAuthenticated, role, registerJobSeeker, registerEmployer } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState(initialRole);
  const [form, setForm] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && role) {
    return <Navigate to={getDashboardHomeByRole(role)} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleRoleSwitch = (nextRole) => {
    setAccountType(nextRole);
    setErrors({});
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateRegistrationForm(form, accountType);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      let createdUser;
      if (accountType === USER_ROLES.EMPLOYER) {
        createdUser = await registerEmployer({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim() || null,
          companyName: form.companyName.trim(),
          industry: form.industry.trim() || null,
          location: form.location.trim() || null,
          website: form.website.trim() || null,
        });
      } else {
        createdUser = await registerJobSeeker({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim() || null,
          headline: form.headline.trim() || null,
          location: form.location.trim() || null,
        });
      }

      showSuccess('Account created successfully!');
      navigate(getDashboardHomeByRole(createdUser.role), { replace: true });
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      const msg = err.message || 'Registration failed. Please check your details.';
      setApiError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-7">
          <div className="cb-card p-4 p-md-5">
            <div className="text-center mb-4">
              <h1 className="h3 fw-bold mb-1">Create Your CareerBridge Account</h1>
              <p className="text-muted small mb-0">
                Choose your account type to get started.
              </p>
            </div>

            <div className="row g-2 mb-4" role="tablist" aria-label="Account type">
              <div className="col-6">
                <button
                  type="button"
                  className={`btn w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 ${
                    accountType === USER_ROLES.JOB_SEEKER ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => handleRoleSwitch(USER_ROLES.JOB_SEEKER)}
                >
                  <FiUser size={16} /> Job Seeker
                </button>
              </div>
              <div className="col-6">
                <button
                  type="button"
                  className={`btn w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 ${
                    accountType === USER_ROLES.EMPLOYER ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => handleRoleSwitch(USER_ROLES.EMPLOYER)}
                >
                  <FiBriefcase size={16} /> Employer
                </button>
              </div>
            </div>

            {apiError && (
              <div className="alert alert-danger small py-2" role="alert">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-2">
                <div className="col-md-6">
                  <FormInput
                    label="Full Name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    error={errors.fullName}
                    placeholder="Alex Rivera"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    label="Email Address"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    error={errors.email}
                    placeholder="alex@example.com"
                    required
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-md-6">
                  <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                    placeholder="Min 8 chars, upper, lower, digit"
                    showPasswordToggle
                    required
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    error={errors.confirmPassword}
                    placeholder="Re-enter password"
                    showPasswordToggle
                    required
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-md-6">
                  <FormInput
                    label="Phone Number"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    placeholder="+1-555-0101"
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    label="Location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    error={errors.location}
                    placeholder="Austin, TX or Remote"
                  />
                </div>
              </div>

              {accountType === USER_ROLES.JOB_SEEKER ? (
                <FormInput
                  label="Professional Headline"
                  name="headline"
                  value={form.headline}
                  onChange={handleChange}
                  error={errors.headline}
                  placeholder="e.g. Senior Java & Spring Boot Developer"
                />
              ) : (
                <>
                  <div className="row g-2">
                    <div className="col-md-6">
                      <FormInput
                        label="Company Name"
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        error={errors.companyName}
                        placeholder="Acme Tech Solutions"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <FormInput
                        label="Industry"
                        name="industry"
                        value={form.industry}
                        onChange={handleChange}
                        error={errors.industry}
                        placeholder="Software & Cloud"
                      />
                    </div>
                  </div>
                  <FormInput
                    label="Company Website"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    error={errors.website}
                    placeholder="https://acmetech.example.com"
                  />
                </>
              )}

              <button
                type="submit"
                className="btn btn-primary w-100 fw-semibold py-2 mt-2 d-inline-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                <FiUserPlus size={16} />
                {submitting
                  ? 'Creating Account...'
                  : accountType === USER_ROLES.EMPLOYER
                  ? 'Register as Employer'
                  : 'Register as Job Seeker'}
              </button>
            </form>

            <div className="text-center small text-muted mt-4 pt-3 border-top">
              Already have an account?{' '}
              <Link to="/login" className="text-primary fw-semibold">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
