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
  togglingId,
  deletingId,
  emptyTitle = 'Your list is fresh and clear!',
  emptyDescription = 'Add something fun, important, or tiny to kick off a lovely day.',
  emptyActionLabel = 'Add your first task',
  showRestore = false,
  onToggle,
  onEdit,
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
        title={emptyTitle}
        description={emptyDescription}
        action={
          onOpenAddModal ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onOpenAddModal}
            >
              <Plus size={15} strokeWidth={2.5} />
              <span>{emptyActionLabel}</span>
            </button>
          ) : null
        }
      />
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Nothing matched your filters"
        description={
          searchQuery.trim()
            ? `We couldn't find any tasks matching "${searchQuery}".`
            : 'No tasks match the selected filters right now.'
        }
        action={
          onClearSearch ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClearSearch}
            >
              Clear filters
            </button>
          ) : null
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
          showRestore={showRestore}
          onToggle={onToggle}
          onEdit={onEdit}
          onRequestDelete={onRequestDelete}
          isToggling={togglingId === task._id}
          isDeleting={deletingId === task._id}
        />
      ))}
    </div>
  );
}
