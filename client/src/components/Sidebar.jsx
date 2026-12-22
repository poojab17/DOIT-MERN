import {
  Check,
  CheckCircle2,
  Home,
  ListTodo,
  Settings,
  Sun,
  X,
} from 'lucide-react';

export default function Sidebar({
  activeView,
  onSelectView,
  pendingCount,
  dueTodayCount,
  completedCount,
  isOpen,
  onClose,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'all', label: 'All Tasks', icon: ListTodo, count: pendingCount },
    { id: 'myday', label: 'My Day', icon: Sun, count: dueTodayCount },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, count: completedCount },
  ];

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
              <span className="brand-name">DOIT</span>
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
          {navItems.map((item) => {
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
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="nav-badge tabular-nums">{item.count}</span>
                )}
              </button>
            );
          })}

          <div className="sidebar-section-label">Preferences</div>
          <button
            type="button"
            className={`nav-item ${activeView === 'settings' ? 'active' : ''}`}
            onClick={() => handleSelect('settings')}
            aria-current={activeView === 'settings' ? 'page' : undefined}
          >
            <Settings size={18} strokeWidth={activeView === 'settings' ? 2.4 : 2} />
            <span className="nav-item-label">Settings</span>
          </button>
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
