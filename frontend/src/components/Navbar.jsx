import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import { getDashboardHomeByRole } from '../utils/constants';

export default function Navbar() {
  const { isAuthenticated, user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const dashboardPath = getDashboardHomeByRole(role);

  return (
    <nav className="navbar navbar-expand-lg cb-navbar sticky-top">
      <div className="container">
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark">
          <span className="cb-brand-mark">CB</span>
          <span>CareerBridge</span>
        </Link>

        <button
          type="button"
          className="navbar-toggler border-0"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <NavLink to="/" end className="nav-link cb-nav-link" onClick={() => setOpen(false)}>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/jobs" className="nav-link cb-nav-link" onClick={() => setOpen(false)}>
                Find Jobs
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/about" className="nav-link cb-nav-link" onClick={() => setOpen(false)}>
                About Us
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/contact" className="nav-link cb-nav-link" onClick={() => setOpen(false)}>
                Contact Us
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1 fw-semibold"
                  onClick={() => setOpen(false)}
                >
                  <FiUser size={15} />
                  {user?.fullName || 'Dashboard'}
                </Link>
                <button
                  type="button"
                  className="btn btn-light btn-sm d-inline-flex align-items-center gap-1 text-danger fw-semibold"
                  onClick={handleLogout}
                >
                  <FiLogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-primary btn-sm fw-semibold px-3"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm fw-semibold px-3"
                  onClick={() => setOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
