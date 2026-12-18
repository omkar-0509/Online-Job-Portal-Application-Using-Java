import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiInfo, FiMail } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import { isValidEmail } from '../../utils/validation';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [infoBanner, setInfoBanner] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setInfoBanner(
      'Password reset email delivery is not yet exposed by the Phase 1 backend API (/api/v1/auth/forgot-password). Please contact a platform administrator or enable the endpoint in Phase 3.'
    );
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <div className="cb-card p-4 p-md-5">
            <h1 className="h3 fw-bold mb-1">Forgot Password</h1>
            <p className="text-muted small mb-4">
              Enter your registered email address to request password recovery.
            </p>

            {infoBanner && (
              <div className="alert alert-info small d-flex align-items-start gap-2" role="status">
                <FiInfo className="mt-1 flex-shrink-0" size={16} />
                <span>{infoBanner}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <FormInput
                label="Registered Email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                error={error}
                placeholder="you@example.com"
                required
              />

              <button type="submit" className="btn btn-primary w-100 fw-semibold d-inline-flex align-items-center justify-content-center gap-2">
                <FiMail size={16} /> Request Reset Link
              </button>
            </form>

            <div className="d-flex justify-content-between small mt-4 pt-3 border-top">
              <Link to="/login" className="text-primary fw-medium">
                ← Back to Login
              </Link>
              <Link to="/reset-password" className="text-secondary fw-medium">
                Have a reset token?
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
