import {
  CloudOff,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import EmptyState from './EmptyState.jsx';
import Loading from './Loading.jsx';
import TaskCard, { PASTEL_TONES } from './TaskCard.jsx';

export default function TaskList({
  tasks,
  totalCount,
  loading,
  error,
  searchQuery,
  layout,
  deletingId,
  onRetry,
  onRequestDelete,
  onOpenAddModal,
  onClearSearch,
}) {
  if (loading) {
    return <Loading rows={4} layout={layout} />;
  }

  if (error) {
    return (
      <EmptyState
        icon={CloudOff}
        variant="error"
        title="Oops, couldn't load your tasks"
        description={error.message}
        action={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onRetry}
          >
            <RefreshCw size={14} />
            <span>Try again</span>
          </button>
        }
      />
    );
  }

  if (totalCount === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Your list is fresh and clear!"
        description="Add something fun, important, or tiny to kick off a lovely day."
        action={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onOpenAddModal}
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>Add your first task</span>
          </button>
        }
      />
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Nothing matched your search"
        description={`We couldn't find any tasks matching "${searchQuery}".`}
        action={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearSearch}
          >
            Clear search
          </button>
        }
      />
    );
  }

  return (
    <div className={layout === 'grid' ? 'task-grid' : 'task-list'}>
      {tasks.map((task, index) => (
        <TaskCard
          key={task._id || `task-${index}`}
          task={task}
          tone={PASTEL_TONES[index % PASTEL_TONES.length]}
          layout={layout}
          onRequestDelete={onRequestDelete}
          isDeleting={deletingId === task._id}
        />
      ))}
    </div>
  );
}
