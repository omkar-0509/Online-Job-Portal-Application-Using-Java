import { FiMapPin, FiSearch } from 'react-icons/fi';

export default function SearchBar({
  keyword,
  location,
  onKeywordChange,
  onLocationChange,
  onSubmit,
  buttonLabel = 'Search Jobs',
  compact = false,
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form onSubmit={handleFormSubmit} className={`cb-search-shell ${compact ? 'border' : ''}`}>
      <div className="row g-2 align-items-center">
        <div className="col-12 col-md-5">
          <div className="input-group">
            <span className="input-group-text bg-transparent border-0 text-muted">
              <FiSearch size={18} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Job title, skills, or company..."
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              aria-label="Search keyword"
            />
          </div>
        </div>
        <div className="col-12 col-md-4 border-md-start">
          <div className="input-group">
            <span className="input-group-text bg-transparent border-0 text-muted">
              <FiMapPin size={18} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="City, state, or Remote"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              aria-label="Search location"
            />
          </div>
        </div>
        <div className="col-12 col-md-3 d-grid">
          <button type="submit" className="btn btn-primary fw-semibold py-2 px-3 rounded-3">
            {buttonLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
