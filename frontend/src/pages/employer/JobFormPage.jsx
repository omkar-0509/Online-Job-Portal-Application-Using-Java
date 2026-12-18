import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';
import ErrorMessage from '../../components/ErrorMessage';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import LoadingSpinner from '../../components/LoadingSpinner';
import useNotification from '../../hooks/useNotification';
import employerService from '../../services/employerService';
import {
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  JOB_STATUSES,
  JOB_TYPES,
  WORK_MODES,
} from '../../utils/constants';
import { validateJobForm } from '../../utils/validation';

const EMPTY_JOB = {
  title: '',
  description: '',
  responsibilities: '',
  requirements: '',
  category: '',
  location: '',
  jobType: 'FULL_TIME',
  workMode: 'REMOTE',
  experienceLevel: 'MID',
  minSalary: '',
  maxSalary: '',
  salaryCurrency: 'USD',
  skillsRequired: '',
  openingsCount: 1,
  applicationDeadline: '',
  status: 'OPEN',
};

export default function JobFormPage({ mode = 'create' }) {
  const { jobId } = useParams();
  const isEdit = mode === 'edit' && Boolean(jobId);
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  const [form, setForm] = useState(EMPTY_JOB);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadExistingJob = useCallback(async () => {
    if (!isEdit) return;
    setLoading(true);
    setLoadError('');
    try {
      const data = await employerService.getMyJobById(jobId);
      setForm({
        title: data.title || '',
        description: data.description || '',
        responsibilities: data.responsibilities || '',
        requirements: data.requirements || '',
        category: data.category || '',
        location: data.location || '',
        jobType: data.jobType || 'FULL_TIME',
        workMode: data.workMode || 'REMOTE',
        experienceLevel: data.experienceLevel || 'MID',
        minSalary: data.minSalary ?? '',
        maxSalary: data.maxSalary ?? '',
        salaryCurrency: data.salaryCurrency || 'USD',
        skillsRequired: data.skillsRequired || '',
        openingsCount: data.openingsCount ?? 1,
        applicationDeadline: data.applicationDeadline || '',
        status: data.status || 'OPEN',
      });
    } catch (err) {
      setLoadError(err.message || 'Unable to load job posting.');
    } finally {
      setLoading(false);
    }
  }, [isEdit, jobId]);

  useEffect(() => {
    loadExistingJob();
  }, [loadExistingJob]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateJobForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      responsibilities: form.responsibilities.trim() || null,
      requirements: form.requirements.trim() || null,
      category: form.category.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      workMode: form.workMode,
      experienceLevel: form.experienceLevel,
      minSalary: form.minSalary !== '' ? Number(form.minSalary) : null,
      maxSalary: form.maxSalary !== '' ? Number(form.maxSalary) : null,
      salaryCurrency: (form.salaryCurrency || 'USD').trim().toUpperCase(),
      skillsRequired: form.skillsRequired.trim() || null,
      openingsCount: form.openingsCount !== '' ? Number(form.openingsCount) : 1,
      applicationDeadline: form.applicationDeadline || null,
      status: form.status || 'OPEN',
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        await employerService.updateJob(jobId, payload);
        showSuccess('Job updated successfully!');
        navigate(`/employer/jobs/${jobId}`);
      } else {
        const created = await employerService.createJob(payload);
        showSuccess('Job posted successfully!');
        navigate(`/employer/jobs/${created.id}`);
      }
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      showError(err.message || 'Unable to save job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading job details..." />;
  if (loadError) return <ErrorMessage message={loadError} onRetry={loadExistingJob} />;

  return (
    <div className="cb-card p-4 p-md-5">
      <h2 className="h4 fw-bold mb-1">{isEdit ? 'Edit Job Posting' : 'Post a New Job'}</h2>
      <p className="text-muted small mb-4">
        Provide clear role details, compensation range, and required skills.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-3">
          <div className="col-md-8">
            <FormInput label="Job Title" name="title" value={form.title} onChange={handleChange} error={errors.title} placeholder="Senior Java Backend Engineer" required />
          </div>
          <div className="col-md-4">
            <FormSelect label="Category" name="category" value={form.category} onChange={handleChange} options={JOB_CATEGORIES} error={errors.category} required />
          </div>

          <div className="col-md-4">
            <FormInput label="Location" name="location" value={form.location} onChange={handleChange} error={errors.location} placeholder="San Francisco, CA or Remote" required />
          </div>
          <div className="col-md-4">
            <FormSelect label="Job Type" name="jobType" value={form.jobType} onChange={handleChange} options={JOB_TYPES} error={errors.jobType} required />
          </div>
          <div className="col-md-4">
            <FormSelect label="Work Mode" name="workMode" value={form.workMode} onChange={handleChange} options={WORK_MODES} error={errors.workMode} required />
          </div>

          <div className="col-md-4">
            <FormSelect label="Experience Level" name="experienceLevel" value={form.experienceLevel} onChange={handleChange} options={EXPERIENCE_LEVELS} error={errors.experienceLevel} required />
          </div>
          <div className="col-md-2">
            <FormInput label="Min Salary" name="minSalary" type="number" min="0" value={form.minSalary} onChange={handleChange} error={errors.minSalary} />
          </div>
          <div className="col-md-2">
            <FormInput label="Max Salary" name="maxSalary" type="number" min="0" value={form.maxSalary} onChange={handleChange} error={errors.maxSalary} />
          </div>
          <div className="col-md-2">
            <FormInput label="Currency" name="salaryCurrency" value={form.salaryCurrency} onChange={handleChange} error={errors.salaryCurrency} />
          </div>
          <div className="col-md-2">
            <FormInput label="Vacancies" name="openingsCount" type="number" min="1" value={form.openingsCount} onChange={handleChange} error={errors.openingsCount} />
          </div>

          <div className="col-md-6">
            <FormInput label="Required Skills (comma-separated)" name="skillsRequired" value={form.skillsRequired} onChange={handleChange} error={errors.skillsRequired} placeholder="Java, Spring Boot, MySQL, JWT" />
          </div>
          <div className="col-md-3">
            <FormInput label="Application Deadline" name="applicationDeadline" type="date" value={form.applicationDeadline} onChange={handleChange} error={errors.applicationDeadline} />
          </div>
          <div className="col-md-3">
            <FormSelect label="Status" name="status" value={form.status} onChange={handleChange} options={JOB_STATUSES} error={errors.status} />
          </div>

          <div className="col-12">
            <FormInput label="Job Description" name="description" as="textarea" rows={4} value={form.description} onChange={handleChange} error={errors.description} required />
          </div>
          <div className="col-md-6">
            <FormInput label="Responsibilities" name="responsibilities" as="textarea" rows={4} value={form.responsibilities} onChange={handleChange} error={errors.responsibilities} />
          </div>
          <div className="col-md-6">
            <FormInput label="Qualifications & Requirements" name="requirements" as="textarea" rows={4} value={form.requirements} onChange={handleChange} error={errors.requirements} />
          </div>
        </div>

        <div className="d-flex gap-2 mt-3">
          <button type="submit" className="btn btn-primary fw-semibold px-4" disabled={submitting}>
            <FiSave className="me-1" /> {submitting ? 'Saving...' : isEdit ? 'Update Job' : 'Publish Job'}
          </button>
          <button type="button" className="btn btn-light" onClick={() => navigate('/employer/manage-jobs')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
