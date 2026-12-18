export const USER_ROLES = {
  JOB_SEEKER: 'JOB_SEEKER',
  EMPLOYER: 'EMPLOYER',
  ADMIN: 'ADMIN',
};

export const ACCOUNT_STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

export const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'FREELANCE', label: 'Freelance' },
];

export const WORK_MODES = [
  { value: 'ONSITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

export const EXPERIENCE_LEVELS = [
  { value: 'ENTRY', label: 'Entry Level' },
  { value: 'MID', label: 'Mid Level' },
  { value: 'SENIOR', label: 'Senior Level' },
  { value: 'LEAD', label: 'Lead / Principal' },
  { value: 'EXECUTIVE', label: 'Executive' },
];

export const JOB_STATUSES = [
  { value: 'OPEN', label: 'Open' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'CLOSED', label: 'Closed' },
];

export const APPLICATION_STATUSES = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'OFFERED', label: 'Offered' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
];

export const CONTACT_MESSAGE_STATUSES = [
  { value: 'NEW', label: 'New' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
];

export const JOB_CATEGORIES = [
  'Software Engineering',
  'Data Science & AI',
  'DevOps & Cloud',
  'Product Management',
  'UI/UX Design',
  'Quality Assurance',
  'Cybersecurity',
  'Finance & Operations',
  'Marketing & Growth',
];

export function formatEnumLabel(value) {
  if (!value) return '—';
  return String(value)
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatSalaryRange(minSalary, maxSalary, currency = 'USD') {
  if (minSalary == null && maxSalary == null) return 'Compensation undisclosed';
  const fmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0,
  });
  if (minSalary != null && maxSalary != null) {
    return `${fmt.format(minSalary)} - ${fmt.format(maxSalary)}`;
  }
  if (minSalary != null) return `From ${fmt.format(minSalary)}`;
  return `Up to ${fmt.format(maxSalary)}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFileSize(bytes) {
  if (bytes == null || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeProfileCompletion(profile) {
  if (!profile) return 0;
  const fields = [
    profile.fullName,
    profile.phone,
    profile.headline,
    profile.bio,
    profile.location,
    profile.skills,
    profile.education,
    profile.currentTitle,
    profile.expectedSalary,
    profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl,
  ];
  const filled = fields.filter((val) => val !== null && val !== undefined && String(val).trim() !== '').length;
  return Math.round((filled / fields.length) * 100);
}

export function getDashboardHomeByRole(role) {
  switch (role) {
    case USER_ROLES.JOB_SEEKER:
      return '/job-seeker/dashboard';
    case USER_ROLES.EMPLOYER:
      return '/employer/dashboard';
    case USER_ROLES.ADMIN:
      return '/admin/dashboard';
    default:
      return '/';
  }
}
