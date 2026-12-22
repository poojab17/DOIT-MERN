import {
  BookOpen,
  Flower2,
  Heart,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';

export const PASTEL_TONES = ['pink', 'blue', 'yellow', 'sage'];

const TONE_ICONS = {
  pink: Heart,
  blue: Star,
  yellow: Sparkles,
  sage: Flower2,
};

export default function TaskCard({
  task,
  tone = 'pink',
  layout = 'list',
  onRequestDelete,
  isDeleting = false,
}) {
  const Icon = TONE_ICONS[tone] || BookOpen;

  if (layout === 'grid') {
    return (
      <article className={`task-card tone-${tone}-soft`}>
        <div className="task-card-header">
          <span className="task-bubble" aria-hidden="true">
            <Icon size={17} strokeWidth={2.2} />
          </span>
          <button
            type="button"
            className="btn-icon danger"
            onClick={() => onRequestDelete(task)}
            disabled={isDeleting || !task._id}
            aria-label={`Delete ${task.taskName}`}
            title="Remove task"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <h3 className="task-name">{task.taskName || 'Untitled task'}</h3>

        <span className="task-card-tag">On your list</span>
      </article>
    );
  }

  return (
    <article className={`task-row tone-${tone}-soft`}>
      <div className="task-main">
        <span className="task-bubble" aria-hidden="true">
          <Icon size={17} strokeWidth={2.2} />
        </span>
        <div className="task-info">
          <h3 className="task-name">{task.taskName || 'Untitled task'}</h3>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn-icon danger"
          onClick={() => onRequestDelete(task)}
          disabled={isDeleting || !task._id}
          aria-label={`Delete ${task.taskName}`}
          title="Remove task"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}
