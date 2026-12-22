import {
  Check,
  CheckCircle2,
  Home,
  ListTodo,
  Settings,
  Sun,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'all', label: 'All Tasks', icon: ListTodo, showCount: true },
  { id: 'myday', label: 'My Day', icon: Sun },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeView,
  onSelectView,
  taskCount,
  isOpen,
  onClose,
}) {
  const handleSelect = (id) => {
    onSelectView(id);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Sidebar navigation"
      >
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Check size={20} strokeWidth={3} />
            </div>
            <div className="brand-text">
              <span className="brand-name">Doit</span>
              <span className="brand-tagline">Plan happy days</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {NAV_ITEMS.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span className="nav-item-label">{item.label}</span>
                {item.showCount && taskCount !== null && (
                  <span className="nav-badge tabular-nums">{taskCount}</span>
                )}
              </button>
            );
          })}

          <div className="sidebar-section-label">Preferences</div>
          {NAV_ITEMS.slice(4).map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span className="nav-item-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-cheer-card">
            <span className="sidebar-cheer-title">Daily reminder ✨</span>
            <p className="sidebar-cheer-text">
              Small steps still move you forward. One cozy task at a time.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
