import { Link } from 'react-router-dom';
import { FiAward, FiCheckCircle, FiShield, FiUsers } from 'react-icons/fi';

export default function AboutUsPage() {
  return (
    <div>
      <section className="bg-white border-bottom py-5">
        <div className="container py-2">
          <div className="col-lg-8">
            <span className="cb-chip cb-chip-primary mb-2">About CareerBridge</span>
            <h1 className="display-6 cb-section-title mb-3">
              Built to Make Hiring Transparent, Structured, and Human
            </h1>
            <p className="lead text-muted mb-0">
              CareerBridge brings job seekers, verified employers, and platform administrators together on one unified hiring architecture—eliminating guesswork from job discovery and application tracking.
            </p>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {[
              {
                icon: FiShield,
                title: 'Verified Organizations',
                text: 'Every employer profile supports administrative verification so candidates can trust company authenticity before applying.',
              },
              {
                icon: FiUsers,
                title: 'Role-Tailored Workspaces',
                text: 'Dedicated dashboards empower candidates to manage resumes and applications while recruiters evaluate pipelines cleanly.',
              },
              {
                icon: FiAward,
                title: 'Clarity at Every Stage',
                text: 'Clear compensation ranges, work modes, required skills, and real-time application status updates keep everyone aligned.',
              },
              {
                icon: FiCheckCircle,
                title: 'Enterprise-Grade Security',
                text: 'Stateless JWT authentication, BCrypt password hashing, and strict resource ownership protect every account.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="col-12 col-md-6">
                  <div className="cb-card p-4 h-100 d-flex align-items-start gap-3">
                    <div className="cb-stat-icon bg-primary-subtle text-primary flex-shrink-0">
                      <Icon />
                    </div>
                    <div>
                      <h5 className="fw-bold mb-2">{card.title}</h5>
                      <p className="text-muted mb-0">{card.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cb-card p-4 p-md-5 mt-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div>
              <h4 className="fw-bold mb-1">Have questions or feedback?</h4>
              <p className="text-muted mb-0">Reach out directly to our platform support team.</p>
            </div>
            <div className="d-flex gap-2">
              <Link to="/jobs" className="btn btn-outline-primary fw-semibold">
                Browse Jobs
              </Link>
              <Link to="/contact" className="btn btn-primary fw-semibold">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
