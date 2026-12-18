import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiInfo, FiLock } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import { isStrongPassword } from '../../utils/validation';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    token: searchParams.get('token') || '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [infoBanner, setInfoBanner] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.token.trim()) nextErrors.token = 'Reset token is required.';
    if (!isStrongPassword(form.newPassword)) {
      nextErrors.newPassword = 'Password must be at least 8 characters with uppercase, lowercase, and a digit.';
    }
    if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setInfoBanner(
      'Backend endpoint /api/v1/auth/reset-password is not implemented in Phase 1. No password change was submitted.'
    );
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <div className="cb-card p-4 p-md-5">
            <h1 className="h3 fw-bold mb-1">Reset Password</h1>
            <p className="text-muted small mb-4">
              Choose a new strong password for your account.
            </p>

            {infoBanner && (
              <div className="alert alert-info small d-flex align-items-start gap-2" role="status">
                <FiInfo className="mt-1 flex-shrink-0" size={16} />
                <span>{infoBanner}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <FormInput
                label="Reset Token"
                name="token"
                value={form.token}
                onChange={handleChange}
                error={errors.token}
                placeholder="Paste verification token"
                required
              />

              <FormInput
                label="New Password"
                name="newPassword"
                type="password"
                value={form.newPassword}
                onChange={handleChange}
                error={errors.newPassword}
                showPasswordToggle
                required
              />

              <FormInput
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                showPasswordToggle
                required
              />

              <button type="submit" className="btn btn-primary w-100 fw-semibold d-inline-flex align-items-center justify-content-center gap-2">
                <FiLock size={16} /> Reset Password
              </button>
            </form>

            <div className="text-center small mt-4 pt-3 border-top">
              <Link to="/login" className="text-primary fw-medium">
                Return to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
