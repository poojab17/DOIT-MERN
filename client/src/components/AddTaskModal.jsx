import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 1000;

const PRIORITIES = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

function toDateInputValue(isoOrDate) {
  if (!isoOrDate) return '';
  if (typeof isoOrDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)) {
    return isoOrDate;
  }
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getLocalDateString(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AddTaskModal({
  isOpen,
  mode = 'create',
  initialTask = null,
  defaultPriority = 'medium',
  defaultDueDate = '',
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(defaultPriority);
  const [dueDate, setDueDate] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState(null);
  const inputRef = useRef(null);

  const isEdit = mode === 'edit' && Boolean(initialTask);

  useEffect(() => {
    if (!isOpen) return;

    if (isEdit && initialTask) {
      setTaskName(initialTask.taskName || '');
      setDescription(initialTask.description || '');
      setPriority(initialTask.priority || 'medium');
      setDueDate(toDateInputValue(initialTask.dueDate));
    } else {
      setTaskName('');
      setDescription('');
      setPriority(defaultPriority || 'medium');
      setDueDate(defaultDueDate || '');
    }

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
  }, [isOpen, isEdit, initialTask, defaultPriority, defaultDueDate, isSubmitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const trimmed = taskName.trim();
    if (!trimmed) {
      return 'Please enter a task title.';
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      return `Please keep the title under ${MAX_TITLE_LENGTH} characters.`;
    }
    if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
      return `Please keep the description under ${MAX_DESCRIPTION_LENGTH} characters.`;
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const error = validate();
    if (error) {
      setValidationError(error);
      inputRef.current?.focus();
      return;
    }

    setValidationError('');
    setApiError(null);

    const payload = {
      taskName: taskName.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
    };

    const result = await onSubmit(payload);
    if (!result.ok && !result.ignored) {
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
      aria-labelledby="task-modal-title"
    >
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title" className="modal-title">
              {isEdit ? 'Edit task ✏️' : 'Add a new task ✨'}
            </h2>
            <p className="modal-subtitle">
              {isEdit
                ? 'Update the details and save your changes.'
                : 'Plan something meaningful and save it to DOIT.'}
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
                Task title
              </label>
              <input
                ref={inputRef}
                id="task-name-input"
                type="text"
                className={`form-input ${validationError ? 'invalid' : ''}`}
                placeholder="e.g., Finish design notes, buy fresh flowers..."
                value={taskName}
                onChange={(e) => {
                  setTaskName(e.target.value);
                  if (validationError) setValidationError('');
                  if (apiError) setApiError(null);
                }}
                maxLength={MAX_TITLE_LENGTH + 20}
                disabled={isSubmitting}
                autoComplete="off"
              />
              {validationError && (
                <p className="form-error" role="alert">
                  <AlertCircle size={13} />
                  {validationError}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-desc-input" className="form-label">
                Description <span className="form-optional">(optional)</span>
              </label>
              <textarea
                id="task-desc-input"
                className="form-textarea"
                rows={3}
                placeholder="Add helpful notes, steps, or links..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (validationError) setValidationError('');
                }}
                maxLength={MAX_DESCRIPTION_LENGTH + 20}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-row-split">
              <div className="form-group">
                <span className="form-label">Priority</span>
                <div className="priority-selector" role="group" aria-label="Task priority">
                  {PRIORITIES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`priority-option priority-${item.id} ${
                        priority === item.id ? 'active' : ''
                      }`}
                      onClick={() => setPriority(item.id)}
                      disabled={isSubmitting}
                      aria-pressed={priority === item.id}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="task-due-input" className="form-label">
                  Due date <span className="form-optional">(optional)</span>
                </label>
                <input
                  id="task-due-input"
                  type="date"
                  className="form-input form-date-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isSubmitting}
                />
                <div className="quick-date-row">
                  <button
                    type="button"
                    className="quick-date-chip"
                    onClick={() => setDueDate(getLocalDateString(0))}
                    disabled={isSubmitting}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className="quick-date-chip"
                    onClick={() => setDueDate(getLocalDateString(1))}
                    disabled={isSubmitting}
                  >
                    Tomorrow
                  </button>
                  {dueDate && (
                    <button
                      type="button"
                      className="quick-date-chip clear"
                      onClick={() => setDueDate('')}
                      disabled={isSubmitting}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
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
                <span>{isEdit ? 'Save Changes' : 'Save Task'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
