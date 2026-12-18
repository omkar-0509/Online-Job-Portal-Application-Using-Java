import { FiFilter, FiRotateCcw } from 'react-icons/fi';
import { EXPERIENCE_LEVELS, JOB_CATEGORIES, JOB_TYPES, WORK_MODES } from '../utils/constants';

export default function FilterPanel({ filters, onChange, onClear }) {
  const updateField = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <div className="cb-card p-3 p-md-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
          <FiFilter size={16} className="text-primary" />
          Filter Opportunities
        </h6>
        <button type="button" className="btn btn-link btn-sm text-decoration-none p-0" onClick={onClear}>
          <FiRotateCcw size={13} className="me-1" />
          Clear all
        </button>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Category</label>
        <select
          className="form-select form-select-sm"
          value={filters.category || ''}
          onChange={(e) => updateField('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Job Type</label>
        <select
          className="form-select form-select-sm"
          value={filters.jobType || ''}
          onChange={(e) => updateField('jobType', e.target.value)}
        >
          <option value="">All Types</option>
          {JOB_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Work Mode</label>
        <select
          className="form-select form-select-sm"
          value={filters.workMode || ''}
          onChange={(e) => updateField('workMode', e.target.value)}
        >
          <option value="">Any Work Mode</option>
          {WORK_MODES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Experience Level</label>
        <select
          className="form-select form-select-sm"
          value={filters.experienceLevel || ''}
          onChange={(e) => updateField('experienceLevel', e.target.value)}
        >
          <option value="">All Levels</option>
          {EXPERIENCE_LEVELS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="row g-2">
        <div className="col-6">
          <label className="form-label small fw-semibold">Min Salary</label>
          <input
            type="number"
            min="0"
            className="form-control form-control-sm"
            placeholder="e.g. 80000"
            value={filters.minSalary || ''}
            onChange={(e) => updateField('minSalary', e.target.value)}
          />
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold">Max Salary</label>
          <input
            type="number"
            min="0"
            className="form-control form-control-sm"
            placeholder="e.g. 180000"
            value={filters.maxSalary || ''}
            onChange={(e) => updateField('maxSalary', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
