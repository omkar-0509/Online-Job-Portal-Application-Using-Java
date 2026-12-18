export default function FormSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error,
  required = false,
  disabled = false,
}) {
  const selectId = `select-${name}`;

  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={selectId} className="form-label fw-medium small text-dark">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        className={`form-select ${error ? 'is-invalid' : ''}`}
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
