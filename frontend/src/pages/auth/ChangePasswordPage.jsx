import { useState } from 'react';
import { FiCheckCircle, FiLock } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import useNotification from '../../hooks/useNotification';
import authService from '../../services/authService';
import { isStrongPassword } from '../../utils/validation';

export default function ChangePasswordPage() {
  const { showSuccess, showError } = useNotification();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
    if (updated) setUpdated(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.currentPassword) nextErrors.currentPassword = 'Current password is required.';
    if (!isStrongPassword(form.newPassword)) {
      nextErrors.newPassword = 'New password must be at least 8 characters with uppercase, lowercase, and a digit.';
    }
    if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (form.currentPassword && form.currentPassword === form.newPassword) {
      nextErrors.newPassword = 'New password must differ from your current password.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setUpdated(true);
      showSuccess('Password updated successfully.');
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      const msg = err.message || 'Unable to update password.';
      setApiError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-7">
        <div className="cb-card p-4 p-md-5">
          <h2 className="h4 fw-bold mb-1">Change Password</h2>
          <p className="text-muted small mb-4">
            Keep your account secure with a strong password containing uppercase, lowercase, and numeric characters.
          </p>

          {updated && (
            <div className="alert alert-success small d-flex align-items-center gap-2" role="status">
              <FiCheckCircle size={16} />
              <span>Your password has been updated. Use your new password on next sign-in.</span>
            </div>
          )}

          {apiError && (
            <div className="alert alert-danger small" role="alert">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <FormInput
              label="Current Password"
              name="currentPassword"
              type="password"
              value={form.currentPassword}
              onChange={handleChange}
              error={errors.currentPassword}
              showPasswordToggle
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

            <button
              type="submit"
              className="btn btn-primary fw-semibold px-4 d-inline-flex align-items-center gap-2"
              disabled={submitting}
            >
              <FiLock size={15} /> {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
