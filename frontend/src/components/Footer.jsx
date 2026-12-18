import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="cb-footer pt-5 pb-4 mt-auto">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary-subtle">
          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="cb-brand-mark">CB</span>
              <span className="fs-5 fw-bold text-white">CareerBridge</span>
            </div>
            <p className="small text-secondary mb-0">
              Connecting skilled professionals with verified employers through transparent job discovery, structured resume management, and real-time application tracking.
            </p>
          </div>

          <div className="col-6 col-md-2">
            <h6 className="text-white fw-semibold mb-3">Explore</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/jobs">Find Jobs</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-3">
            <h6 className="text-white fw-semibold mb-3">Job Seekers</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/register?role=JOB_SEEKER">Create Candidate Account</Link></li>
              <li><Link to="/job-seeker/dashboard">Candidate Dashboard</Link></li>
              <li><Link to="/job-seeker/resumes">Resume Manager</Link></li>
              <li><Link to="/job-seeker/saved-jobs">Saved Jobs</Link></li>
            </ul>
          </div>

          <div className="col-12 col-md-3">
            <h6 className="text-white fw-semibold mb-3">Employers</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/register?role=EMPLOYER">Register Company</Link></li>
              <li><Link to="/employer/post-job">Post a Job</Link></li>
              <li><Link to="/employer/manage-jobs">Manage Jobs</Link></li>
              <li><Link to="/login">Employer Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between pt-3 small text-secondary gap-2">
          <span>© {new Date().getFullYear()} CareerBridge Online Job Portal.</span>
          <span>Powered by Spring Boot &amp; React</span>
        </div>
      </div>
    </footer>
  );
}
