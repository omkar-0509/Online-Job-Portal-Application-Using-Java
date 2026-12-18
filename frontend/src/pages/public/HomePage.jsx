import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiAward,
  FiBookOpen,
  FiBriefcase,
  FiCheckCircle,
  FiCompass,
  FiFileText,
  FiLayers,
  FiSearch,
  FiShield,
  FiTrendingUp,
  FiUserPlus,
} from 'react-icons/fi';
import CompanyCard from '../../components/CompanyCard';
import EmptyState from '../../components/EmptyState';
import ErrorMessage from '../../components/ErrorMessage';
import JobCard from '../../components/JobCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import SearchBar from '../../components/SearchBar';
import employerService from '../../services/employerService';
import jobService from '../../services/jobService';
import { JOB_CATEGORIES } from '../../utils/constants';

const POPULAR_CATEGORIES = [
  { name: 'Software Engineering', icon: FiLayers, subtitle: 'Backend, Full-Stack & Systems' },
  { name: 'Data Science & AI', icon: FiTrendingUp, subtitle: 'ML Engineering & Analytics' },
  { name: 'DevOps & Cloud', icon: FiShield, subtitle: 'Kubernetes, CI/CD & SRE' },
  { name: 'Product Management', icon: FiCompass, subtitle: 'Strategy, Roadmaps & Growth' },
  { name: 'UI/UX Design', icon: FiAward, subtitle: 'Product Design & Research' },
  { name: 'Cybersecurity', icon: FiBriefcase, subtitle: 'AppSec & Cloud Security' },
];

const CAREER_RESOURCES = [
  {
    title: 'Crafting an ATS-Ready Engineering Resume',
    summary: 'Structure technical achievements with measurable outcomes so recruiters spot impact in seconds.',
    tag: 'Resume Guide',
  },
  {
    title: 'Preparing for System Design & Backend Interviews',
    summary: 'A practical checklist covering REST API boundaries, database indexing, and trade-off discussions.',
    tag: 'Interview Prep',
  },
  {
    title: 'Evaluating Remote & Hybrid Compensation Packages',
    summary: 'Compare base salary, growth trajectory, and benefits transparently across verified employers.',
    tag: 'Career Growth',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topCompanies, setTopCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [jobsRes, companiesRes] = await Promise.all([
        jobService.searchJobs({ page: 0, size: 6, sort: 'createdAt,desc' }),
        employerService.listVerifiedEmployers({ page: 0, size: 4, sort: 'createdAt,desc' }),
      ]);
      setFeaturedJobs(jobsRes.content || []);
      setTopCompanies(companiesRes.content || []);
    } catch (err) {
      setError(err.message || 'Unable to load live opportunities right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleHeroSearch = () => {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="cb-hero">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-9">
              <div className="cb-hero-badge mb-3">
                <FiCheckCircle size={14} /> Verified Employers &amp; Transparent Hiring
              </div>
              <h1 className="display-5 fw-bold mb-3">
                Find Your Next Career Defining Role
              </h1>
              <p className="lead text-light opacity-75 mb-4 mx-auto" style={{ maxWidth: 680 }}>
                Explore curated engineering, product, cloud, and enterprise opportunities from verified hiring teams—track every application in one place.
              </p>

              <SearchBar
                keyword={keyword}
                location={location}
                onKeywordChange={setKeyword}
                onLocationChange={setLocation}
                onSubmit={handleHeroSearch}
              />

              <div className="d-flex flex-wrap justify-content-center gap-2 mt-3 small">
                <span className="text-light opacity-75">Trending:</span>
                {['Java', 'Spring Boot', 'React', 'Remote', 'DevOps'].map((term) => (
                  <Link
                    key={term}
                    to={`/jobs?keyword=${encodeURIComponent(term)}`}
                    className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 rounded-pill px-3 py-1"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-2 mb-4">
            <div>
              <h2 className="h3 cb-section-title mb-1">Popular Job Categories</h2>
              <p className="text-muted mb-0">Jump straight into high-demand roles across core disciplines.</p>
            </div>
            <Link to="/jobs" className="btn btn-outline-primary btn-sm fw-semibold">
              Browse All {JOB_CATEGORIES.length} Categories →
            </Link>
          </div>

          <div className="row g-3">
            {POPULAR_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.name} className="col-12 col-sm-6 col-lg-4">
                  <Link
                    to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                    className="cb-card cb-card-hover p-3 d-flex align-items-center gap-3 text-dark h-100"
                  >
                    <div className="cb-stat-icon bg-primary-subtle text-primary flex-shrink-0">
                      <Icon />
                    </div>
                    <div>
                      <div className="fw-bold">{cat.name}</div>
                      <div className="small text-muted">{cat.subtitle}</div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-2 mb-4">
            <div>
              <h2 className="h3 cb-section-title mb-1">Featured Opportunities</h2>
              <p className="text-muted mb-0">Latest open positions published by employers on the platform.</p>
            </div>
            <Link to="/jobs" className="btn btn-primary btn-sm fw-semibold">
              Explore All Jobs →
            </Link>
          </div>

          {error && <ErrorMessage message={error} onRetry={loadHomeData} />}

          {loading ? (
            <LoadingSpinner text="Loading featured jobs..." />
          ) : featuredJobs.length === 0 ? (
            <EmptyState
              title="No open jobs published yet"
              description="Once the backend is connected and employers post open roles, featured jobs will appear here."
              action={
                <Link to="/register?role=EMPLOYER" className="btn btn-outline-primary btn-sm">
                  Post the First Job
                </Link>
              }
            />
          ) : (
            <div className="row g-3">
              {featuredJobs.map((job) => (
                <div key={job.id} className="col-12 col-md-6 col-lg-4">
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Top Companies */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-2 mb-4">
            <div>
              <h2 className="h3 cb-section-title mb-1">Top Verified Companies</h2>
              <p className="text-muted mb-0">Organizations verified by our platform administration team.</p>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading verified employers..." />
          ) : topCompanies.length === 0 ? (
            <EmptyState
              title="No verified employers listed yet"
              description="Verified company profiles appear here once approved by an administrator."
            />
          ) : (
            <div className="row g-3">
              {topCompanies.map((company) => (
                <div key={company.id} className="col-12 col-sm-6 col-lg-3">
                  <CompanyCard company={company} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose & How It Works */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="row g-5">
            <div className="col-12 col-lg-6">
              <h2 className="h3 cb-section-title mb-3">Why Choose CareerBridge</h2>
              <div className="d-flex flex-column gap-3">
                {[
                  {
                    icon: FiShield,
                    title: 'Verified Employer Accounts',
                    desc: 'Admin-verified company profiles reduce spam and give candidates confidence in every listing.',
                  },
                  {
                    icon: FiFileText,
                    title: 'Centralized Resume Library',
                    desc: 'Upload PDF, DOC, or DOCX resumes, set a primary CV, and apply to roles in seconds.',
                  },
                  {
                    icon: FiTrendingUp,
                    title: 'Live Application Status Pipeline',
                    desc: 'Track every submission from Applied through Shortlisted, Interview, and Offer stages.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="cb-card p-3 d-flex align-items-start gap-3">
                      <div className="cb-stat-icon bg-primary-subtle text-primary flex-shrink-0">
                        <Icon />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">{item.title}</h6>
                        <p className="text-muted small mb-0">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <h2 className="h3 cb-section-title mb-3">How It Works</h2>
              <div className="d-flex flex-column gap-3">
                {[
                  {
                    step: '01',
                    icon: FiUserPlus,
                    title: 'Create Your Account',
                    desc: 'Sign up as a Job Seeker to build your profile or as an Employer to represent your company.',
                  },
                  {
                    icon: FiSearch,
                    step: '02',
                    title: 'Discover & Filter Matches',
                    desc: 'Narrow roles by keyword, location, work mode, experience level, category, and salary range.',
                  },
                  {
                    icon: FiCheckCircle,
                    step: '03',
                    title: 'Apply & Track Progress',
                    desc: 'Submit your primary resume with a tailored cover letter and follow recruiter updates in real time.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.step} className="cb-card p-3 d-flex align-items-start gap-3">
                      <div className="cb-stat-icon bg-success-subtle text-success flex-shrink-0 fw-bold">
                        <Icon />
                      </div>
                      <div>
                        <div className="small text-primary fw-bold">STEP {item.step}</div>
                        <h6 className="fw-bold mb-1">{item.title}</h6>
                        <p className="text-muted small mb-0">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Career Resources */}
      <section className="py-5">
        <div className="container">
          <div className="mb-4">
            <h2 className="h3 cb-section-title mb-1">Career Resources</h2>
            <p className="text-muted mb-0">Actionable advice to sharpen your applications and technical interviews.</p>
          </div>

          <div className="row g-3">
            {CAREER_RESOURCES.map((res) => (
              <div key={res.title} className="col-12 col-md-4">
                <div className="cb-card p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <span className="cb-chip cb-chip-primary mb-2">
                      <FiBookOpen size={12} /> {res.tag}
                    </span>
                    <h6 className="fw-bold mb-2">{res.title}</h6>
                    <p className="text-muted small mb-3">{res.summary}</p>
                  </div>
                  <Link to="/jobs" className="small fw-semibold text-primary">
                    Explore matching roles →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-5">
        <div className="container">
          <div
            className="rounded-4 p-4 p-md-5 text-white d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4"
            style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #0f766e 100%)' }}
          >
            <div>
              <h2 className="h3 fw-bold mb-2">Ready to Accelerate Your Career or Hiring?</h2>
              <p className="mb-0 text-light opacity-75">
                Join CareerBridge today as a candidate or verified hiring organization.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2 flex-shrink-0">
              <Link to="/register?role=JOB_SEEKER" className="btn btn-light fw-semibold px-4">
                Join as Job Seeker
              </Link>
              <Link to="/register?role=EMPLOYER" className="btn btn-outline-light fw-semibold px-4">
                Hire Talent
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
