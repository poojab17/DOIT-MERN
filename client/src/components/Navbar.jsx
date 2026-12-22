import { Menu, RefreshCw, Search, Settings, Smile, X } from 'lucide-react';

export default function Navbar({
  searchQuery,
  onSearchChange,
  onRefresh,
  onOpenSettings,
  onOpenSidebar,
  loading,
}) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="search-pill-bar">
          <span className="search-circle-icon" aria-hidden="true">
            <Search size={15} strokeWidth={2.5} />
          </span>

          <input
            type="text"
            className="search-pill-input"
            placeholder="Search your tasks..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search tasks"
          />

          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="round-icon-btn"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh list"
          aria-label="Refresh list"
        >
          <RefreshCw size={16} className={loading ? 'spinner' : ''} />
        </button>
        <button
          type="button"
          className="round-icon-btn"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Settings"
        >
          <Settings size={16} />
        </button>
        <div className="round-avatar" title="Your Doit space" aria-label="Profile">
          <Smile size={19} strokeWidth={2.2} />
        </div>
      </div>
    </header>
  );
}
