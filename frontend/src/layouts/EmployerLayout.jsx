import {
  FiBriefcase,
  FiEdit,
  FiHome,
  FiList,
  FiLock,
  FiPlusCircle,
  FiUsers,
} from 'react-icons/fi';
import DashboardLayout from './DashboardLayout';

const EMPLOYER_NAV = [
  { to: '/employer/dashboard', label: 'Overview', icon: FiHome, end: true },
  { to: '/employer/profile', label: 'Company Profile', icon: FiBriefcase, end: true },
  { to: '/employer/profile/edit', label: 'Edit Company Profile', icon: FiEdit },
  { to: '/employer/post-job', label: 'Post New Job', icon: FiPlusCircle },
  { to: '/employer/manage-jobs', label: 'Manage Jobs', icon: FiList },
  { to: '/employer/applicants', label: 'View Applicants', icon: FiUsers },
  { to: '/employer/change-password', label: 'Change Password', icon: FiLock },
];

export default function EmployerLayout() {
  return (
    <DashboardLayout
      portalTitle="Employer Workspace"
      brandSubtitle="Recruiter Portal"
      navItems={EMPLOYER_NAV}
    />
  );
}
