const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return Boolean(email && EMAIL_REGEX.test(String(email).trim()));
}

export function isStrongPassword(password) {
  if (!password || password.length < 8) return false;
  return /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
}

export function isValidUrl(value) {
  if (!value || !String(value).trim()) return true;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateLoginForm(values) {
  const errors = {};
  if (!values.email?.trim()) {
    errors.email = 'Email is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export function validateRegistrationForm(values, accountType) {
  const errors = {};
  if (!values.fullName?.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (values.fullName.trim().length > 120) {
    errors.fullName = 'Full name must not exceed 120 characters.';
  }

  if (!values.email?.trim()) {
    errors.email = 'Email is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (!isStrongPassword(values.password)) {
    errors.password = 'Password must be at least 8 characters and include uppercase, lowercase, and a digit.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (accountType === 'EMPLOYER') {
    if (!values.companyName?.trim()) {
      errors.companyName = 'Company name is required.';
    }
    if (!isValidUrl(values.website)) {
      errors.website = 'Enter a valid website URL (starting with http:// or https://).';
    }
  }

  return errors;
}

export function validateJobForm(values) {
  const errors = {};
  if (!values.title?.trim()) errors.title = 'Job title is required.';
  if (!values.description?.trim()) errors.description = 'Job description is required.';
  if (!values.category?.trim()) errors.category = 'Category is required.';
  if (!values.location?.trim()) errors.location = 'Location is required.';
  if (!values.jobType) errors.jobType = 'Job type is required.';
  if (!values.workMode) errors.workMode = 'Work mode is required.';
  if (!values.experienceLevel) errors.experienceLevel = 'Experience level is required.';

  const min = values.minSalary !== '' && values.minSalary != null ? Number(values.minSalary) : null;
  const max = values.maxSalary !== '' && values.maxSalary != null ? Number(values.maxSalary) : null;

  if (min != null && (Number.isNaN(min) || min < 0)) {
    errors.minSalary = 'Minimum salary cannot be negative.';
  }
  if (max != null && (Number.isNaN(max) || max < 0)) {
    errors.maxSalary = 'Maximum salary cannot be negative.';
  }
  if (min != null && max != null && min > max) {
    errors.maxSalary = 'Maximum salary must be greater than or equal to minimum salary.';
  }

  if (values.openingsCount !== '' && values.openingsCount != null && Number(values.openingsCount) < 1) {
    errors.openingsCount = 'Openings count must be at least 1.';
  }
  return errors;
}

export function validateJobSeekerProfileForm(values) {
  const errors = {};
  if (!values.fullName?.trim()) errors.fullName = 'Full name is required.';
  if (values.experienceYears !== '' && values.experienceYears != null && Number(values.experienceYears) < 0) {
    errors.experienceYears = 'Experience years cannot be negative.';
  }
  if (values.expectedSalary !== '' && values.expectedSalary != null && Number(values.expectedSalary) < 0) {
    errors.expectedSalary = 'Expected salary cannot be negative.';
  }
  if (!isValidUrl(values.portfolioUrl)) errors.portfolioUrl = 'Enter a valid http(s) URL.';
  if (!isValidUrl(values.linkedinUrl)) errors.linkedinUrl = 'Enter a valid http(s) URL.';
  if (!isValidUrl(values.githubUrl)) errors.githubUrl = 'Enter a valid http(s) URL.';
  return errors;
}

export function validateEmployerProfileForm(values) {
  const errors = {};
  if (!values.fullName?.trim()) errors.fullName = 'Contact full name is required.';
  if (!values.companyName?.trim()) errors.companyName = 'Company name is required.';
  if (!isValidUrl(values.website)) errors.website = 'Enter a valid http(s) URL.';
  if (!isValidUrl(values.logoUrl)) errors.logoUrl = 'Enter a valid http(s) URL.';
  if (values.foundedYear !== '' && values.foundedYear != null) {
    const yr = Number(values.foundedYear);
    if (Number.isNaN(yr) || yr < 1800 || yr > new Date().getFullYear()) {
      errors.foundedYear = 'Enter a valid founded year.';
    }
  }
  return errors;
}

export function validateContactForm(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Your name is required.';
  if (!values.email?.trim()) {
    errors.email = 'Email is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.subject?.trim()) errors.subject = 'Subject is required.';
  if (!values.message?.trim()) errors.message = 'Message is required.';
  return errors;
}

export function validateResumeFile(file) {
  if (!file) return 'Please select a resume file.';
  const allowedExtensions = ['pdf', 'doc', 'docx'];
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!allowedExtensions.includes(ext) && !allowedTypes.includes(file.type)) {
    return 'Only PDF, DOC, and DOCX files are allowed.';
  }
  if (file.size === 0) {
    return 'Selected file is empty.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'File size must not exceed 5 MB.';
  }
  return '';
}
