import { useCallback, useMemo, useState } from 'react';
import {
  Bell,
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
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import AddTaskModal from '../components/AddTaskModal.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';
import MiniCalendar from '../components/MiniCalendar.jsx';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import StatCard from '../components/StatCard.jsx';
import TaskList from '../components/TaskList.jsx';
import Toast from '../components/Toast.jsx';
import { useTasks } from '../hooks/useTasks.js';

const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
};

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

function toDateKeyFromLocal(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function toDateInputFromLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toDateKeyFromIso(isoString) {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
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
    stats,
    loading,
    error,
    isSaving,
    togglingId,
    deletingId,
    fetchTasks,
    createTask,
    editTask,
    toggleTask,
    removeTask,
  } = useTasks();

  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKeyFromLocal(today);

  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [layout, setLayout] = useState('list');
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  // Settings preferences (UI-only preferences — task data always lives in MongoDB)
  const [defaultPriority, setDefaultPriority] = useState('medium');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showCompletedOnDashboard, setShowCompletedOnDashboard] = useState(true);

  // Modal state (supports create & edit cleanly)
  const [modalState, setModalState] = useState({
    open: false,
    mode: 'create',
    task: null,
    defaultDueDate: '',
  });
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(
    (type, message) => {
      if (!notificationsEnabled && type === 'success') return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    [notificationsEnabled]
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const openCreateModal = useCallback((presetDueDate = '') => {
    setModalState({
      open: true,
      mode: 'create',
      task: null,
      defaultDueDate: presetDueDate,
    });
  }, []);

  const openEditModal = useCallback((task) => {
    setModalState({
      open: true,
      mode: 'edit',
      task,
      defaultDueDate: '',
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const handleRefresh = useCallback(async () => {
    const result = await fetchTasks();
    if (!result.ok) {
      addToast('error', result.error.message);
    } else {
      addToast('success', 'Tasks synced ✨');
    }
  }, [fetchTasks, addToast]);

  const handleModalSubmit = async (payload) => {
    if (modalState.mode === 'edit' && modalState.task?._id) {
      const result = await editTask(modalState.task._id, payload);
      if (result.ok) {
        closeModal();
        addToast('success', 'Task updated ✨');
      }
      return result;
    }

    const result = await createTask(payload);
    if (result.ok) {
      closeModal();
      addToast('success', 'Task added to DOIT ✨');
    }
    return result;
  };

  const handleToggleTask = useCallback(
    async (task) => {
      const result = await toggleTask(task._id);
      if (result.ok) {
        const done = result.task?.isCompleted;
        addToast('success', done ? 'Task completed 🎉' : 'Task moved back to pending.');
      } else if (!result.ignored) {
        addToast('error', result.error?.message || 'Could not update task.');
      }
    },
    [toggleTask, addToast]
  );

  const handleConfirmDelete = async (task) => {
    const result = await removeTask(task._id);
    if (result.ok) {
      setTaskToDelete(null);
      addToast('success', 'Task removed.');
    }
    return result;
  };

  // Due-date counts for calendar dots
  const dueDateCounts = useMemo(() => {
    const counts = {};
    tasks.forEach((task) => {
      const key = toDateKeyFromIso(task.dueDate);
      if (key) {
        counts[key] = (counts[key] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);

  // Sort helper
  const sortTasks = useCallback(
    (list) => {
      const copy = [...list];
      copy.sort((a, b) => {
        if (sortBy === 'newest') {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (tb !== ta) return tb - ta;
          return (Number(b.id) || 0) - (Number(a.id) || 0);
        }
        if (sortBy === 'oldest') {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (ta !== tb) return ta - tb;
          return (Number(a.id) || 0) - (Number(b.id) || 0);
        }
        if (sortBy === 'priority') {
          const diff =
            (PRIORITY_WEIGHT[b.priority] || 2) - (PRIORITY_WEIGHT[a.priority] || 2);
          if (diff !== 0) return diff;
          return String(a.taskName || '').localeCompare(String(b.taskName || ''));
        }
        if (sortBy === 'due') {
          const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          return da - db;
        }
        if (sortBy === 'a-z') {
          return String(a.taskName || '').localeCompare(String(b.taskName || ''));
        }
        if (sortBy === 'z-a') {
          return String(b.taskName || '').localeCompare(String(a.taskName || ''));
        }
        return 0;
      });
      return copy;
    },
    [sortBy]
  );

  const applySearch = useCallback(
    (list) => {
      const query = searchQuery.trim().toLowerCase();
      if (!query) return list;
      return list.filter(
        (task) =>
          String(task.taskName || '').toLowerCase().includes(query) ||
          String(task.description || '').toLowerCase().includes(query)
      );
    },
    [searchQuery]
  );

  const applyFilters = useCallback(
    (list, { allowStatus = true } = {}) => {
      let result = applySearch(list);

      if (allowStatus) {
        if (statusFilter === 'completed') {
          result = result.filter((task) => task.isCompleted === true);
        } else if (statusFilter === 'pending') {
          result = result.filter((task) => task.isCompleted !== true);
        }
      }

      if (priorityFilter !== 'all') {
        result = result.filter(
          (task) => (task.priority || 'medium') === priorityFilter
        );
      }

      return sortTasks(result);
    },
    [applySearch, statusFilter, priorityFilter, sortTasks]
  );

  const dashboardTasks = useMemo(() => {
    const base = showCompletedOnDashboard
      ? tasks
      : tasks.filter((task) => task.isCompleted !== true);
    return applyFilters(base);
  }, [tasks, showCompletedOnDashboard, applyFilters]);

  const allTasksList = useMemo(() => applyFilters(tasks), [tasks, applyFilters]);

  const dueTodayRaw = useMemo(
    () => tasks.filter((task) => toDateKeyFromIso(task.dueDate) === todayKey),
    [tasks, todayKey]
  );

  const dueTodayFiltered = useMemo(
    () => applyFilters(dueTodayRaw, { allowStatus: true }),
    [dueTodayRaw, applyFilters]
  );

  const completedRaw = useMemo(
    () => tasks.filter((task) => task.isCompleted === true),
    [tasks]
  );

  const completedFiltered = useMemo(
    () => applyFilters(completedRaw, { allowStatus: false }),
    [completedRaw, applyFilters]
  );

  const selectedDateKey = toDateKeyFromLocal(selectedDate);
  const selectedDateTasks = useMemo(
    () => tasks.filter((task) => toDateKeyFromIso(task.dueDate) === selectedDateKey),
    [tasks, selectedDateKey]
  );
  const isTodaySelected = isSameDay(selectedDate, today);

  const clearAllFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
  };

  const renderFilterBar = (showStatus = true) => (
    <div className="filter-bar">
      {showStatus && (
        <div className="filter-group" role="group" aria-label="Filter by status">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'completed', label: 'Completed' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter-chip ${statusFilter === item.id ? 'active' : ''}`}
              onClick={() => setStatusFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="filter-group" role="group" aria-label="Filter by priority">
        {[
          { id: 'all', label: 'All priorities' },
          { id: 'high', label: 'High' },
          { id: 'medium', label: 'Medium' },
          { id: 'low', label: 'Low' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`filter-chip ${priorityFilter === item.id ? 'active' : ''}`}
            onClick={() => setPriorityFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderTasksSection = ({
    heading,
    list,
    emptyTotal,
    showStatusFilter = true,
    showRestore = false,
    emptyTitle,
    emptyDescription,
    emptyActionLabel,
    onEmptyAction,
  }) => (
    <section aria-label={heading}>
      <div className="section-header">
        <div className="section-title-row">
          <h2 className="section-title">{heading}</h2>
          {!loading && !error && (
            <span className="count-pill tabular-nums">
              {list.length}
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
            <option value="priority">Priority: High → Low</option>
            <option value="due">Due date: Soonest</option>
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

      {renderFilterBar(showStatusFilter)}

      <div className="panel">
        <TaskList
          tasks={list}
          totalCount={emptyTotal}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          layout={layout}
          togglingId={togglingId}
          deletingId={deletingId}
          showRestore={showRestore}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          emptyActionLabel={emptyActionLabel}
          onToggle={handleToggleTask}
          onEdit={openEditModal}
          onRetry={handleRefresh}
          onRequestDelete={setTaskToDelete}
          onOpenAddModal={onEmptyAction}
          onClearSearch={clearAllFilters}
        />
      </div>
    </section>
  );

  const renderSettingsView = () => (
    <div className="settings-grid">
      <section className="settings-card yellow">
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <SlidersHorizontal size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">Task Preferences</h2>
            <p className="settings-card-subtitle">
              Tailor how DOIT behaves while you plan.
            </p>
          </div>
        </div>

        <div className="pref-toggle-row">
          <div>
            <div className="pref-label">Default View</div>
            <div className="pref-desc">List rows or pastel cards</div>
          </div>
          <div className="view-toggle" role="group" aria-label="Task display style">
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

        <div className="pref-toggle-row">
          <div>
            <div className="pref-label">Default Priority</div>
            <div className="pref-desc">Pre-selected for new tasks</div>
          </div>
          <select
            className="sort-select"
            value={defaultPriority}
            onChange={(e) => setDefaultPriority(e.target.value)}
            aria-label="Default priority for new tasks"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="pref-toggle-row">
          <div>
            <div className="pref-label">Show Completed on Dashboard</div>
            <div className="pref-desc">Keep finished tasks visible on home</div>
          </div>
          <button
            type="button"
            className={`toggle-switch ${showCompletedOnDashboard ? 'on' : ''}`}
            onClick={() => setShowCompletedOnDashboard((prev) => !prev)}
            role="switch"
            aria-checked={showCompletedOnDashboard}
            aria-label="Show completed tasks on dashboard"
          >
            <span className="toggle-thumb" />
          </button>
        </div>
      </section>

      <section className="settings-card pink">
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <Bell size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">Notifications &amp; Sync</h2>
            <p className="settings-card-subtitle">
              Control feedback messages and keep everything fresh.
            </p>
          </div>
        </div>

        <div className="pref-toggle-row">
          <div>
            <div className="pref-label">Action Alerts</div>
            <div className="pref-desc">Show confirmation toasts after saving</div>
          </div>
          <button
            type="button"
            className={`toggle-switch ${notificationsEnabled ? 'on' : ''}`}
            onClick={() => setNotificationsEnabled((prev) => !prev)}
            role="switch"
            aria-checked={notificationsEnabled}
            aria-label="Toggle notification toasts"
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        <div className="pref-toggle-row">
          <div>
            <div className="pref-label">Sync List</div>
            <div className="pref-desc">Reload your latest tasks right now</div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'spinner' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      <section className="settings-card blue">
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <Palette size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">Pastel Palette</h2>
            <p className="settings-card-subtitle">
              Soft colors crafted for calm, joyful planning.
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

      <section className="settings-card sage">
        <div className="settings-card-header">
          <div className="settings-icon" aria-hidden="true">
            <Heart size={19} />
          </div>
          <div>
            <h2 className="settings-card-title">About DOIT</h2>
            <p className="settings-card-subtitle">
              Your cheerful personal productivity workspace.
            </p>
          </div>
        </div>
        <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--sage-ink)', lineHeight: 1.6 }}>
          Plan your day, track progress in real time, set priorities and due dates,
          and celebrate every checkmark along the way.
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
          pendingCount={loading || error ? null : stats.pending}
          dueTodayCount={loading || error ? null : dueTodayRaw.length}
          completedCount={loading || error ? null : stats.completed}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="main-area">
          <Navbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={handleRefresh}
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
                        onClick={() => openCreateModal('')}
                      >
                        <Plus size={16} strokeWidth={2.6} />
                        <span>Add Task</span>
                      </button>
                    </div>
                  </header>

                  <section className="bento-stats-stack" aria-label="Task statistics">
                    <div className="bento-stats-top">
                      <StatCard
                        label="Total Tasks"
                        value={loading || error ? '—' : stats.total}
                        badge={
                          loading
                            ? 'Updating'
                            : error
                            ? 'Offline'
                            : dueTodayRaw.length > 0
                            ? `${dueTodayRaw.length} due today`
                            : 'All synced'
                        }
                        helper={
                          loading
                            ? 'Loading your tasks...'
                            : error
                            ? 'Could not load tasks'
                            : stats.total === 0
                            ? 'Start by adding your first task!'
                            : `${stats.total} ${stats.total === 1 ? 'task' : 'tasks'} in DOIT`
                        }
                        icon={ListTodo}
                        tone="yellow"
                      />
                      <StatCard
                        label="Completed"
                        value={loading || error ? '—' : stats.completed}
                        helper={
                          stats.completed === 0
                            ? 'Check off a task to celebrate!'
                            : `${stats.completed} finished so far`
                        }
                        icon={CheckCircle2}
                        tone="pink"
                      />
                    </div>
                    <div className="bento-stats-bottom">
                      <StatCard
                        label="Pending"
                        value={loading || error ? '—' : stats.pending}
                        helper={
                          stats.pending === 0 && stats.total > 0
                            ? 'Everything is done 🎉'
                            : `${stats.pending} left to go`
                        }
                        icon={Clock3}
                        tone="sage"
                      />
                      <StatCard
                        label="Productivity Rate"
                        value={loading || error ? '—' : `${stats.productivityRate}%`}
                        progress={loading || error ? 0 : stats.productivityRate}
                        helper={
                          stats.total === 0
                            ? 'Add tasks to start tracking'
                            : `${stats.completed} of ${stats.total} completed`
                        }
                        icon={Percent}
                        tone="blue"
                      />
                    </div>
                  </section>

                  {renderTasksSection({
                    heading: 'Your Tasks',
                    list: dashboardTasks,
                    emptyTotal: showCompletedOnDashboard
                      ? tasks.length
                      : stats.pending,
                    onEmptyAction: () => openCreateModal(''),
                  })}
                </>
              )}

              {activeView === 'all' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">All Tasks</h1>
                      <p className="greeting-subtitle">
                        Search, filter, sort, edit, and check off everything in DOIT.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openCreateModal('')}
                    >
                      <Plus size={16} strokeWidth={2.6} />
                      <span>Add Task</span>
                    </button>
                  </header>
                  {renderTasksSection({
                    heading: 'All Tasks',
                    list: allTasksList,
                    emptyTotal: tasks.length,
                    onEmptyAction: () => openCreateModal(''),
                  })}
                </>
              )}

              {activeView === 'myday' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">My Day</h1>
                      <p className="greeting-subtitle">
                        {formatDate(today)} — tasks scheduled for today.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openCreateModal(toDateInputFromLocal(today))}
                    >
                      <Plus size={16} strokeWidth={2.6} />
                      <span>Add for Today</span>
                    </button>
                  </header>
                  {renderTasksSection({
                    heading: 'Due Today',
                    list: dueTodayFiltered,
                    emptyTotal: dueTodayRaw.length,
                    emptyTitle: 'Nothing due today!',
                    emptyDescription:
                      'Your day is wide open. Enjoy the calm or schedule a task for today.',
                    emptyActionLabel: 'Add a task for today',
                    onEmptyAction: () => openCreateModal(toDateInputFromLocal(today)),
                  })}
                </>
              )}

              {activeView === 'completed' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">Completed</h1>
                      <p className="greeting-subtitle">
                        Every task you&apos;ve finished — restore any task anytime.
                      </p>
                    </div>
                  </header>
                  {renderTasksSection({
                    heading: 'Finished Tasks',
                    list: completedFiltered,
                    emptyTotal: completedRaw.length,
                    showStatusFilter: false,
                    showRestore: true,
                    emptyTitle: 'No completed tasks yet',
                    emptyDescription:
                      'Check off a task on your Dashboard or All Tasks to see your wins here.',
                    emptyActionLabel: 'Add a Task',
                    onEmptyAction: () => openCreateModal(''),
                  })}
                </>
              )}

              {activeView === 'settings' && (
                <>
                  <header className="greeting-block">
                    <div>
                      <h1 className="greeting-title">Settings</h1>
                      <p className="greeting-subtitle">
                        Customize your DOIT experience.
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
                dueDateCounts={dueDateCounts}
              />

              <section className="focus-card">
                <span className="focus-badge">
                  <Sparkles size={13} />
                  <span>{isTodaySelected ? 'Today' : formatDate(selectedDate)}</span>
                </span>
                <h2 className="focus-title">
                  {loading
                    ? 'Loading...'
                    : selectedDateTasks.length === 0
                    ? isTodaySelected
                      ? 'Clear schedule!'
                      : 'No tasks due'
                    : `${selectedDateTasks.length} ${
                        selectedDateTasks.length === 1 ? 'task' : 'tasks'
                      } due`}
                </h2>

                {selectedDateTasks.length > 0 ? (
                  <div className="focus-task-list">
                    {selectedDateTasks.slice(0, 4).map((task) => (
                      <div
                        key={task._id}
                        className={`focus-task-item ${task.isCompleted ? 'done' : ''}`}
                      >
                        <span
                          className={`focus-task-dot ${task.isCompleted ? 'done' : ''}`}
                          aria-hidden="true"
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {task.taskName}
                        </span>
                      </div>
                    ))}
                    {selectedDateTasks.length > 4 && (
                      <p className="focus-text" style={{ fontSize: 12 }}>
                        +{selectedDateTasks.length - 4} more due this day
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="focus-text">
                    {stats.total === 0
                      ? 'Add your first task to start organizing your day.'
                      : `${stats.pending} pending · ${stats.completed} completed overall (${stats.productivityRate}% done).`}
                  </p>
                )}

                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  style={{ marginTop: 4 }}
                  onClick={() => openCreateModal(toDateInputFromLocal(selectedDate))}
                >
                  <Plus size={16} strokeWidth={2.6} />
                  <span>
                    {isTodaySelected ? 'Add Task for Today' : 'Add Task for Date'}
                  </span>
                </button>
              </section>
            </aside>
          </div>
        </div>
      </div>

      <AddTaskModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialTask={modalState.task}
        defaultPriority={defaultPriority}
        defaultDueDate={modalState.defaultDueDate}
        isSubmitting={isSaving}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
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
