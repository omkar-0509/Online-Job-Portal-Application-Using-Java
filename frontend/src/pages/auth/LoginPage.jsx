import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FiLogIn } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import { getDashboardHomeByRole } from '../../utils/constants';
import { validateLoginForm } from '../../utils/validation';

export default function LoginPage() {
  const { isAuthenticated, role, login } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      const loggedInUser = await login(form);
      showSuccess(`Welcome back, ${loggedInUser.fullName}!`);
      const destination = location.state?.from?.pathname || getDashboardHomeByRole(loggedInUser.role);
      navigate(destination, { replace: true });
    } catch (err) {
      const msg = err.message || 'Invalid email or password.';
      setApiError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <div className="cb-card p-4 p-md-5">
            <div className="text-center mb-4">
              <h1 className="h3 fw-bold mb-1">Sign In to CareerBridge</h1>
              <p className="text-muted small mb-0">
                Access your Job Seeker, Employer, or Admin workspace.
              </p>
            </div>

            {apiError && (
              <div className="alert alert-danger small py-2" role="alert">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="you@example.com"
                required
              />

              <FormInput
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                placeholder="Enter your password"
                showPasswordToggle
                required
              />

              <div className="d-flex justify-content-end mb-3">
                <Link to="/forgot-password" className="small text-primary fw-medium">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 fw-semibold py-2 d-inline-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                <FiLogIn size={16} />
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="text-center small text-muted mt-4 pt-3 border-top">
              New to CareerBridge?{' '}
              <Link to="/register" className="text-primary fw-semibold">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
