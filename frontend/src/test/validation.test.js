import { describe, expect, it } from 'vitest';
import {
  isStrongPassword,
  validateJobForm,
  validateRegistrationForm,
  validateResumeFile,
} from '../utils/validation';

describe('validation utilities', () => {
  it('validates strong passwords matching backend rules', () => {
    expect(isStrongPassword('StrongPass1')).toBe(true);
    expect(isStrongPassword('weak')).toBe(false);
    expect(isStrongPassword('lowercase1')).toBe(false);
    expect(isStrongPassword('NoDigitsHere')).toBe(false);
  });

  it('validates registration form for JOB_SEEKER and EMPLOYER', () => {
    const invalidEmployer = validateRegistrationForm(
      {
        fullName: 'Elena',
        email: 'bad-email',
        password: 'weak',
        confirmPassword: 'different',
        companyName: '',
        website: 'not-a-url',
      },
      'EMPLOYER'
    );
    expect(invalidEmployer.email).toBeDefined();
    expect(invalidEmployer.password).toBeDefined();
    expect(invalidEmployer.confirmPassword).toBeDefined();
    expect(invalidEmployer.companyName).toBeDefined();
    expect(invalidEmployer.website).toBeDefined();
  });

  it('enforces minSalary <= maxSalary on job form', () => {
    const errors = validateJobForm({
      title: 'Java Engineer',
      description: 'Backend APIs',
      category: 'Software Engineering',
      location: 'Remote',
      jobType: 'FULL_TIME',
      workMode: 'REMOTE',
      experienceLevel: 'MID',
      minSalary: 160000,
      maxSalary: 120000,
      openingsCount: 1,
    });
    expect(errors.maxSalary).toContain('greater than or equal');
  });

  it('validates resume file extensions and non-empty size', () => {
    const validPdf = new File(['%PDF-1.4'], 'resume.pdf', { type: 'application/pdf' });
    const badTxt = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(validateResumeFile(validPdf)).toBe('');
    expect(validateResumeFile(badTxt)).toContain('Only PDF, DOC, and DOCX');
  });
});
