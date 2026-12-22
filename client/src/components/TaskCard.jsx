import {
  Calendar,
  Check,
  Loader2,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';

export const PASTEL_TONES = ['pink', 'blue', 'yellow', 'sage'];

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDueDate(isoString) {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;

  // Compare calendar date in UTC to match YYYY-MM-DD storage
  const dueKey = `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const tmrw = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tmrwKey = `${tmrw.getFullYear()}-${tmrw.getMonth()}-${tmrw.getDate()}`;

  if (dueKey === todayKey) return { label: 'Today', isToday: true, overdue: false };
  if (dueKey === tmrwKey) return { label: 'Tomorrow', isToday: false, overdue: false };

  const dueLocalStart = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const todayLocalStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const overdue = dueLocalStart < todayLocalStart;

  const label = dueLocalStart.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return { label, isToday: false, overdue };
}

export default function TaskCard({
  task,
  tone = 'pink',
  layout = 'list',
  onToggle,
  onEdit,
  onRequestDelete,
  isToggling = false,
  isDeleting = false,
  showRestore = false,
}) {
  const isCompleted = task?.isCompleted === true;
  const priority = task?.priority || 'medium';
  const dueInfo = formatDueDate(task?.dueDate);

  const checkButton = (
    <button
      type="button"
      className={`task-check-btn ${isCompleted ? 'checked' : ''}`}
      onClick={() => onToggle(task)}
      disabled={isToggling || isDeleting || !task._id}
      aria-label={isCompleted ? `Mark "${task.taskName}" as pending` : `Mark "${task.taskName}" as completed`}
      aria-pressed={isCompleted}
      title={isCompleted ? 'Undo completion' : 'Mark complete'}
    >
      {isToggling ? (
        <Loader2 size={14} className="spinner" />
      ) : isCompleted ? (
        <Check size={15} strokeWidth={3} />
      ) : null}
    </button>
  );

  const metaPills = (
    <div className="task-meta-pills">
      <span className={`priority-pill priority-${priority}`}>
        {PRIORITY_LABELS[priority] || 'Medium'}
      </span>
      {dueInfo && (
        <span
          className={`due-pill ${
            dueInfo.overdue && !isCompleted
              ? 'overdue'
              : dueInfo.isToday
              ? 'today'
              : ''
          }`}
        >
          <Calendar size={11} strokeWidth={2.4} />
          <span>{dueInfo.label}</span>
        </span>
      )}
    </div>
  );

  const actions = (
    <div className="task-actions">
      {showRestore && isCompleted ? (
        <button
          type="button"
          className="btn-icon restore"
          onClick={() => onToggle(task)}
          disabled={isToggling || isDeleting || !task._id}
          aria-label={`Restore ${task.taskName}`}
          title="Restore to pending"
        >
          <RotateCcw size={14} />
        </button>
      ) : (
        <button
          type="button"
          className="btn-icon"
          onClick={() => onEdit(task)}
          disabled={isDeleting || !task._id}
          aria-label={`Edit ${task.taskName}`}
          title="Edit task"
        >
          <Pencil size={14} />
        </button>
      )}

      <button
        type="button"
        className="btn-icon danger"
        onClick={() => onRequestDelete(task)}
        disabled={isDeleting || !task._id}
        aria-label={`Delete ${task.taskName}`}
        title="Delete task"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  if (layout === 'grid') {
    return (
      <article
        className={`task-card tone-${tone}-soft ${isCompleted ? 'is-completed' : ''}`}
      >
        <div className="task-card-header">
          {checkButton}
          {actions}
        </div>

        <div className="task-card-content">
          <h3 className="task-name">{task.taskName || 'Untitled task'}</h3>
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}
        </div>

        {metaPills}
      </article>
    );
  }

  return (
    <article
      className={`task-row tone-${tone}-soft ${isCompleted ? 'is-completed' : ''}`}
    >
      <div className="task-main">
        {checkButton}
        <div className="task-info">
          <h3 className="task-name">{task.taskName || 'Untitled task'}</h3>
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}
          {metaPills}
        </div>
      </div>

      {actions}
    </article>
  );
}
