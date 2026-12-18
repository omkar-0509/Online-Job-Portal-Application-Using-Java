import { Link, NavLink } from 'react-router-dom';
import { FiLogOut, FiX } from 'react-icons/fi';

export default function Sidebar({
  brandSubtitle,
  navItems = [],
  user,
  onLogout,
  isOpen,
  onClose,
}) {
  return (
    <>
      <div className={`cb-sidebar-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`cb-sidebar p-3 ${isOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-secondary">
          <Link to="/" className="d-flex align-items-center gap-2 text-white" onClick={onClose}>
            <span className="cb-brand-mark">CB</span>
            <div>
              <div className="fw-bold lh-1">CareerBridge</div>
              <small className="text-secondary" style={{ fontSize: '0.72rem' }}>
                {brandSubtitle}
              </small>
            </div>
          </Link>
          <button
            type="button"
            className="btn btn-link text-light d-lg-none p-1"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <FiX size={20} />
          </button>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `cb-sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                {Icon && <Icon size={17} />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="pt-3 mt-3 border-top border-secondary">
          <div className="px-2 mb-2">
            <div className="small fw-semibold text-white text-truncate">{user?.fullName || 'Account'}</div>
            <div className="small text-secondary text-truncate" style={{ fontSize: '0.75rem' }}>
              {user?.email}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={onLogout}
          >
            <FiLogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
