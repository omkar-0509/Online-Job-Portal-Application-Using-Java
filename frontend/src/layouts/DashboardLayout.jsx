import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { FiExternalLink, FiMenu } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import useAuth from '../hooks/useAuth';

export default function DashboardLayout({ portalTitle, brandSubtitle, navItems }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="cb-dashboard-shell">
      <Sidebar
        brandSubtitle={brandSubtitle}
        navItems={navItems}
        user={user}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="cb-dashboard-main">
        <header className="cb-topbar d-flex align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-light btn-sm d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <FiMenu size={18} />
            </button>
            <h1 className="h6 fw-bold mb-0">{portalTitle}</h1>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Link to="/jobs" className="btn btn-outline-secondary btn-sm d-none d-sm-inline-flex align-items-center gap-1">
              <FiExternalLink size={14} /> Browse Public Jobs
            </Link>
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
              {user?.role}
            </span>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
