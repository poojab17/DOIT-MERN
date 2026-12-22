export default function Loading({ rows = 4, layout = 'list' }) {
  if (layout === 'grid') {
    return (
      <div className="task-grid" aria-busy="true" aria-label="Loading tasks">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="skeleton-row"
            style={{ flexDirection: 'column', alignItems: 'stretch', minHeight: 120 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="skeleton-box skeleton-circle" />
              <div className="skeleton-box skeleton-btn" />
            </div>
            <div className="skeleton-lines">
              <div className="skeleton-box skeleton-title" style={{ width: '78%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="skeleton-wrap" aria-busy="true" aria-label="Loading tasks">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-row">
          <div className="skeleton-left">
            <div className="skeleton-box skeleton-circle" />
            <div className="skeleton-lines">
              <div className="skeleton-box skeleton-title" />
            </div>
          </div>
          <div className="skeleton-box skeleton-btn" />
        </div>
      ))}
    </div>
  );
}
