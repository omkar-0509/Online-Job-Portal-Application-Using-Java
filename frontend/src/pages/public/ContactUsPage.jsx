import { useState } from 'react';
import { FiCheckCircle, FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import FormInput from '../../components/FormInput';
import useAuth from '../../hooks/useAuth';
import useNotification from '../../hooks/useNotification';
import contactService from '../../services/contactService';
import { validateContactForm } from '../../utils/validation';

export default function ContactUsPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();

  const [form, setForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await contactService.submitMessage(form);
      setSubmitted(true);
      setForm((prev) => ({ ...prev, subject: '', message: '' }));
      showSuccess('Your message has been sent to our support team.');
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      showError(err.message || 'Failed to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <span className="cb-chip cb-chip-primary mb-2">Get in Touch</span>
          <h1 className="h2 cb-section-title mb-3">Contact CareerBridge Support</h1>
          <p className="text-muted mb-4">
            Questions about employer verification, candidate profiles, or technical support? Send us a message and an administrator will respond promptly.
          </p>

          <div className="d-flex flex-column gap-3">
            {[
              { icon: FiMail, title: 'Email Support', value: 'support@careerbridge.local' },
              { icon: FiPhone, title: 'Phone', value: '+1 (555) 010-2000' },
              { icon: FiMapPin, title: 'Office', value: 'San Francisco, CA & Remote' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="cb-card p-3 d-flex align-items-center gap-3">
                  <div className="cb-stat-icon bg-primary-subtle text-primary flex-shrink-0">
                    <Icon />
                  </div>
                  <div>
                    <div className="small text-muted fw-semibold">{item.title}</div>
                    <div className="fw-medium">{item.value}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="cb-card p-4 p-md-5">
            <h4 className="fw-bold mb-3">Send a Message</h4>

            {submitted && (
              <div className="alert alert-success d-flex align-items-center gap-2">
                <FiCheckCircle /> Thank you! Your inquiry has been logged for review.
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-2">
                <div className="col-md-6">
                  <FormInput
                    label="Full Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    error={errors.name}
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

              <FormInput
                label="Subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                error={errors.subject}
                placeholder="Employer verification or account inquiry"
                required
              />

              <FormInput
                label="Message"
                name="message"
                as="textarea"
                rows={5}
                value={form.message}
                onChange={handleChange}
                error={errors.message}
                placeholder="Describe how we can assist you..."
                required
              />

              <button type="submit" className="btn btn-primary fw-semibold px-4" disabled={submitting}>
                <FiSend className="me-2" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
