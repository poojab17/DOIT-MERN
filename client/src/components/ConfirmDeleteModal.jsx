import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';

export default function ConfirmDeleteModal({
  task,
  isDeleting,
  onCancel,
  onConfirm,
}) {
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    if (!task) return;
    setApiError(null);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [task, isDeleting, onCancel]);

  if (!task) return null;

  const handleConfirm = async () => {
    setApiError(null);
    const result = await onConfirm(task);
    if (!result.ok && !result.ignored) {
      setApiError(result.error);
    }
  };

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget && !isDeleting) {
      onCancel();
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-task-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="delete-task-title" className="modal-title">
              Remove this task?
            </h2>
            <p className="modal-subtitle">
              This will take it off your list for good.
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close confirmation dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {apiError && (
            <div className="alert-error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{apiError.message}</span>
            </div>
          )}

          <div className="delete-preview">
            <span className="delete-preview-name">{task.taskName}</span>
          </div>

          <p className="warning-note">
            Are you sure you want to remove this task? You can always add it back later.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Keep it
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 size={15} className="spinner" />
                <span>Removing...</span>
              </>
            ) : (
              <span>Remove</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
