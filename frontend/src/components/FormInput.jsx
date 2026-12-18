import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  helperText,
  as = 'input',
  rows = 4,
  min,
  max,
  step,
  showPasswordToggle = false,
}) {
  const [visible, setVisible] = useState(false);
  const inputType = type === 'password' && showPasswordToggle ? (visible ? 'text' : 'password') : type;
  const inputId = `field-${name}`;

  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={inputId} className="form-label fw-medium small text-dark">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          name={name}
          rows={rows}
          className={`form-control ${error ? 'is-invalid' : ''}`}
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
        />
      ) : (
        <div className={type === 'password' && showPasswordToggle ? 'input-group' : ''}>
          <input
            id={inputId}
            name={name}
            type={inputType}
            className={`form-control ${error ? 'is-invalid' : ''}`}
            value={value ?? ''}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
          />
          {type === 'password' && showPasswordToggle && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setVisible((prev) => !prev)}
              aria-label={visible ? 'Hide password' : 'Show password'}
            >
              {visible ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          )}
          {error && type === 'password' && showPasswordToggle && (
            <div className="invalid-feedback d-block">{error}</div>
          )}
        </div>
      )}

      {error && !(type === 'password' && showPasswordToggle) && (
        <div className="invalid-feedback d-block">{error}</div>
      )}
      {helperText && !error && <div className="form-text">{helperText}</div>}
    </div>
  );
}
