import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';

const MAX_TASK_NAME_LENGTH = 200;

export default function AddTaskModal({
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [taskName, setTaskName] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    setTaskName('');
    setValidationError('');
    setApiError(null);

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const validate = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Write down a task name first.';
    }
    if (trimmed.length > MAX_TASK_NAME_LENGTH) {
      return `Please keep it under ${MAX_TASK_NAME_LENGTH} characters.`;
    }
    return '';
  };

  const handleChange = (event) => {
    const nextValue = event.target.value;
    setTaskName(nextValue);
    if (validationError) {
      setValidationError(validate(nextValue));
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const error = validate(taskName);
    if (error) {
      setValidationError(error);
      inputRef.current?.focus();
      return;
    }

    setValidationError('');
    setApiError(null);

    const result = await onSubmit(taskName.trim());
    if (!result.ok) {
      setApiError(result.error);
    }
  };

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="add-task-title" className="modal-title">
              Add a new task ✨
            </h2>
            <p className="modal-subtitle">
              What would you like to get done today?
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {apiError && (
              <div className="alert-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{apiError.message}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="task-name-input" className="form-label">
                Task name
              </label>
              <input
                ref={inputRef}
                id="task-name-input"
                type="text"
                className={`form-input ${validationError ? 'invalid' : ''}`}
                placeholder="e.g., Water the plants, read 20 pages..."
                value={taskName}
                onChange={handleChange}
                maxLength={MAX_TASK_NAME_LENGTH + 20}
                disabled={isSubmitting}
                autoComplete="off"
                aria-invalid={Boolean(validationError)}
                aria-describedby={validationError ? 'task-name-error' : 'task-name-hint'}
              />
              {validationError ? (
                <p id="task-name-error" className="form-error" role="alert">
                  <AlertCircle size={13} />
                  {validationError}
                </p>
              ) : (
                <p id="task-name-hint" className="form-hint">
                  Keep it short, clear, and easy to cheer for.
                </p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="spinner" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Add Task</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
