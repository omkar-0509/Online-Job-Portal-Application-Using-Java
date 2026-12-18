import {
  FiBarChart2,
  FiBriefcase,
  FiCheckSquare,
  FiFileText,
  FiHome,
  FiMail,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi';
import DashboardLayout from './DashboardLayout';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Admin Overview', icon: FiHome, end: true },
  { to: '/admin/users', label: 'Manage Users', icon: FiUsers },
  { to: '/admin/job-seekers', label: 'Manage Job Seekers', icon: FiUserCheck },
  { to: '/admin/employers', label: 'Manage Employers', icon: FiCheckSquare },
  { to: '/admin/jobs', label: 'Manage Jobs', icon: FiBriefcase },
  { to: '/admin/applications', label: 'Manage Applications', icon: FiFileText },
  { to: '/admin/contact-messages', label: 'Contact Messages', icon: FiMail },
  { to: '/admin/reports', label: 'Reports & Statistics', icon: FiBarChart2 },
];

export default function AdminLayout() {
  return (
    <DashboardLayout
      portalTitle="Platform Administration"
      brandSubtitle="Admin Console"
      navItems={ADMIN_NAV}
    />
  );
}
