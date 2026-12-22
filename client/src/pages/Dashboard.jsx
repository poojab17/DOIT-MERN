import { useCallback, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock3,
  Heart,
  LayoutGrid,
  List,
  ListTodo,
  Palette,
  Percent,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import AddTaskModal from '../components/AddTaskModal.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import MiniCalendar from '../components/MiniCalendar.jsx';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import StatCard from '../components/StatCard.jsx';
import TaskList from '../components/TaskList.jsx';
import Toast from '../components/Toast.jsx';
import { useTasks } from '../hooks/useTasks.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning! ✨';
  if (hour < 17) return 'Good afternoon! ✨';
  return 'Good evening! ✨';
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function Dashboard() {
  const {
    tasks,
    loading,
    error,
    isAdding,
    deletingId,
    fetchTasks,
    createTask,
    removeTask,
  } = useTasks();

  const today = useMemo(() => new Date(), []);
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [layout, setLayout] = useState('list');
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = query
      ? tasks.filter((task) =>
          String(task.taskName || '').toLowerCase().includes(query)
        )
      : [...tasks];

    matches.sort((a, b) => {
      if (sortBy === 'oldest') return (Number(a.id) || 0) - (Number(b.id) || 0);
      if (sortBy === 'newest') return (Number(b.id) || 0) - (Number(a.id) || 0);
      if (sortBy === 'a-z') {
        return String(a.taskName || '').localeCompare(String(b.taskName || ''));
      }
      if (sortBy === 'z-a') {
        return String(b.taskName || '').localeCompare(String(a.taskName || ''));
      }
      return 0;
    });

    return matches;
  }, [tasks, searchQuery, sortBy]);

  const handleAddSubmit = async (taskName) => {
    const result = await createTask(taskName);
    if (result.ok) {
      setIsAddOpen(false);
      addToast('success', 'Added to your list ✨');
    }
    return result;
  };

  const handleConfirmDelete = async (task) => {
    const result = await removeTask(task._id);
    if (result.ok) {
      setTaskToDelete(null);
      addToast('success', 'Task removed.');
    }
    return result;
  };

  const totalValue = loading || error ? '—' : tasks.length;

  const taskSummaryLine = loading
    ? 'Gathering your tasks...'
    : error
    ? "We'll be right back once your list reconnects."
    : tasks.length === 0
    ? 'Your list is wide open. Enjoy a calm day or add something new!'
    : `You have ${tasks.length} ${
        tasks.length === 1 ? 'task' : 'tasks'
      } waiting for you.`;

  const isTodaySelected = isSameDay(selectedDate, today);

  const renderTasksSection = (heading) => (
    <section aria-label={heading}>
      <div className="section-header">
        <div className="section-title-row">
          <h2 className="section-title">{heading}</h2>
          {!loading && !error && (
            <span className="count-pill tabular-nums">
              {searchQuery.trim()
                ? `${filteredTasks.length} of ${tasks.length}`
                : tasks.length}
            </span>
          )}
        </div>

        <div className="section-controls">
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tasks"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="a-z">A → Z</option>
            <option value="z-a">Z → A</option>
          </select>

          <div className="view-toggle" role="group" aria-label="Task layout">
            <button
              type="button"
              className={`view-toggle-btn ${layout === 'list' ? 'active' : ''}`}
              onClick={() => setLayout('list')}
              aria-label="List view"
              aria-pressed={layout === 'list'}
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${layout === 'grid' ? 'active' : ''}`}
              onClick={() => setLayout('grid')}
              aria-label="Card view"
              aria-pressed={layout === 'grid'}
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <TaskList
          tasks={filteredTasks}
          totalCount={tasks.length}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          layout={layout}
          deletingId={deletingId}
          onRetry={fetchTasks}
          onRequestDelete={setTaskToDelete}
          onOpenAddModal={() => setIsAddOpen(true)}
          onClearSearch={() => setSearchQuery('')}
        />
      </div>
    </section>
  );

  const renderSettingsView = () => (
    <div className="settings-grid">
      <section className="settings-card pink">
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <Palette size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">Pastel Palette</h2>
            <p className="settings-card-subtitle">
              Soft colors designed to keep planning calm and joyful.
            </p>
          </div>
        </div>
        <div className="palette-swatches">
          <span className="swatch-pill">
            <span className="swatch-dot" style={{ background: '#F6B8D8' }} />
            Blush Pink
          </span>
          <span className="swatch-pill">
            <span className="swatch-dot" style={{ background: '#FFE68A' }} />
            Butter Yellow
          </span>
          <span className="swatch-pill">
            <span className="swatch-dot" style={{ background: '#C2D49A' }} />
            Sage Green
          </span>
          <span className="swatch-pill">
            <span className="swatch-dot" style={{ background: '#B9D4F5' }} />
            Powder Blue
          </span>
        </div>
      </section>

      <section className="settings-card yellow">
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <LayoutGrid size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">Layout Style</h2>
            <p className="settings-card-subtitle">
              Choose how your task cards appear while browsing.
            </p>
          </div>
        </div>

        <div className="pref-toggle-row">
          <div>
            <div className="pref-label">Task Display</div>
            <div className="pref-desc">Switch between cozy rows or pastel cards</div>
          </div>
          <div className="view-toggle" role="group" aria-label="Default task layout">
            <button
              type="button"
              className={`view-toggle-btn ${layout === 'list' ? 'active' : ''}`}
              onClick={() => setLayout('list')}
              aria-label="List view"
              aria-pressed={layout === 'list'}
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${layout === 'grid' ? 'active' : ''}`}
              onClick={() => setLayout('grid')}
              aria-label="Card view"
              aria-pressed={layout === 'grid'}
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </section>

      <section className="settings-card sage" style={{ gridColumn: '1 / -1' }}>
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <Heart size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">About Doit</h2>
            <p className="settings-card-subtitle">
              A soft, cheerful space for keeping track of what matters to you.
            </p>
          </div>
        </div>
        <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--sage-ink)', lineHeight: 1.6 }}>
          Add tasks whenever an idea pops up, search your list in a snap, and keep your day
          feeling light and organized.
        </p>
      </section>
    </div>
  );

  return (
    <div className="app-outer">
      <div className="app-shell">
        <Sidebar
          activeView={activeView}
          onSelectView={setActiveView}
          taskCount={loading || error ? null : tasks.length}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="main-area">
          <Navbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={fetchTasks}
            onOpenSettings={() => setActiveView('settings')}
            onOpenSidebar={() => setSidebarOpen(true)}
            loading={loading}
          />

          <div className="workspace-grid">
            <main className="center-column">
              {activeView === 'dashboard' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">{getGreeting()}</h1>
                      <p className="greeting-subtitle">
                        Let&apos;s make today productive.
                      </p>
                    </div>
                    <div className="greeting-actions">
                      <span className="greeting-date-pill">
                        <Calendar size={14} />
                        <span>{formatDate(today)}</span>
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setIsAddOpen(true)}
                      >
                        <Plus size={16} strokeWidth={2.6} />
                        <span>Add Task</span>
                      </button>
                    </div>
                  </header>

                  <section className="bento-stats-stack" aria-label="Task overview">
                    <div className="bento-stats-top">
                      <StatCard
                        label="Total Tasks"
                        value={totalValue}
                        badge={
                          loading
                            ? 'Updating'
                            : error
                            ? 'Offline'
                            : tasks.length === 0
                            ? 'All clear'
                            : 'On your list'
                        }
                        helper={taskSummaryLine}
                        icon={ListTodo}
                        tone="yellow"
                      />
                      <StatCard
                        label="Completed"
                        value="—"
                        badge="Coming soon"
                        helper="Completion check-offs aren't turned on yet"
                        icon={CheckCircle2}
                        tone="pink"
                        subtle
                      />
                    </div>
                    <div className="bento-stats-bottom">
                      <StatCard
                        label="Pending"
                        value="—"
                        badge="Coming soon"
                        helper="Status tracking isn't turned on yet"
                        icon={Clock3}
                        tone="sage"
                        subtle
                      />
                      <StatCard
                        label="Productivity Rate"
                        value="—"
                        badge="Coming soon"
                        helper="Unlocks once completion tracking is enabled"
                        icon={Percent}
                        tone="blue"
                        subtle
                      />
                    </div>
                  </section>

                  {renderTasksSection('Your Tasks')}
                </>
              )}

              {activeView === 'all' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">All Tasks</h1>
                      <p className="greeting-subtitle">
                        Everything currently saved in your Doit list.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setIsAddOpen(true)}
                    >
                      <Plus size={16} strokeWidth={2.6} />
                      <span>Add Task</span>
                    </button>
                  </header>
                  {renderTasksSection('All Tasks')}
                </>
              )}

              {activeView === 'myday' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">My Day</h1>
                      <p className="greeting-subtitle">
                        {formatDate(today)} — focus on what matters most today.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setIsAddOpen(true)}
                    >
                      <Plus size={16} strokeWidth={2.6} />
                      <span>Add Task</span>
                    </button>
                  </header>
                  <div className="notice-banner">
                    <Sun size={18} className="notice-banner-icon" />
                    <p>
                      Due dates aren&apos;t set up yet, so here is your full list to pick
                      your favorites for today.
                    </p>
                  </div>
                  {renderTasksSection("Today's List")}
                </>
              )}

              {activeView === 'completed' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">Completed</h1>
                      <p className="greeting-subtitle">
                        A home for every win you check off.
                      </p>
                    </div>
                  </header>
                  <section className="panel">
                    <EmptyState
                      icon={CheckCircle2}
                      title="Completed tracking is coming soon"
                      description="Check-offs aren't turned on yet, so all of your tasks are safely kept together in All Tasks."
                      action={
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setActiveView('all')}
                        >
                          View All Tasks
                        </button>
                      }
                    />
                  </section>
                </>
              )}

              {activeView === 'settings' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">Settings</h1>
                      <p className="greeting-subtitle">
                        Personalize how Doit looks and feels.
                      </p>
                    </div>
                  </header>
                  {renderSettingsView()}
                </>
              )}
            </main>

            <aside className="right-rail" aria-label="Calendar and daily focus">
              <MiniCalendar
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />

              <section className="focus-card">
                <span className="focus-badge">
                  <Sparkles size={13} />
                  <span>{isTodaySelected ? 'Today' : formatDate(selectedDate)}</span>
                </span>
                <h2 className="focus-title">
                  {loading
                    ? 'Getting cozy...'
                    : error
                    ? 'Take a breather'
                    : tasks.length === 0
                    ? 'All caught up!'
                    : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} ready`}
                </h2>
                <p className="focus-text">
                  {isTodaySelected
                    ? 'Pick one small win to start with and celebrate crossing it off your mind.'
                    : 'Viewing this date on your calendar. Add a task anytime to keep ideas handy.'}
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  style={{ marginTop: 4 }}
                  onClick={() => setIsAddOpen(true)}
                >
                  <Plus size={16} strokeWidth={2.6} />
                  <span>Add Task</span>
                </button>
              </section>
            </aside>
          </div>
        </div>
      </div>

      <AddTaskModal
        isOpen={isAddOpen}
        isSubmitting={isAdding}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddSubmit}
      />

      <ConfirmDeleteModal
        task={taskToDelete}
        isDeleting={Boolean(taskToDelete && deletingId === taskToDelete._id)}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
