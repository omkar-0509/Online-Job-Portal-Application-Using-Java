import {
  FiBookmark,
  FiBriefcase,
  FiEdit,
  FiFileText,
  FiHome,
  FiLock,
  FiSearch,
  FiUpload,
  FiUser,
} from 'react-icons/fi';
import DashboardLayout from './DashboardLayout';

const JOB_SEEKER_NAV = [
  { to: '/job-seeker/dashboard', label: 'Overview', icon: FiHome, end: true },
  { to: '/job-seeker/profile', label: 'My Profile', icon: FiUser },
  { to: '/job-seeker/profile/edit', label: 'Edit Profile', icon: FiEdit },
  { to: '/job-seeker/resumes/upload', label: 'Upload Resume', icon: FiUpload },
  { to: '/job-seeker/resumes', label: 'My Resumes', icon: FiFileText, end: true },
  { to: '/job-seeker/jobs', label: 'Browse Jobs', icon: FiSearch },
  { to: '/job-seeker/saved-jobs', label: 'Saved Jobs', icon: FiBookmark },
  { to: '/job-seeker/applications', label: 'My Applications', icon: FiBriefcase },
  { to: '/job-seeker/change-password', label: 'Change Password', icon: FiLock },
];

export default function JobSeekerLayout() {
  return (
    <DashboardLayout
      portalTitle="Job Seeker Workspace"
      brandSubtitle="Candidate Portal"
      navItems={JOB_SEEKER_NAV}
    />
  );
}
