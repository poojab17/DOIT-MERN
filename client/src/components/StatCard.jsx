function Watermark({ tone }) {
  if (tone === 'yellow') {
    return (
      <svg className="stat-watermark" viewBox="0 0 120 120" aria-hidden="true">
        <path d="M44 14h32v30h30v32H76v30H44V76H14V44h30V14z" fill="#f4d14a" />
      </svg>
    );
  }

  if (tone === 'pink') {
    return (
      <svg className="stat-watermark" viewBox="0 0 120 120" aria-hidden="true">
        <path
          d="M60 102s-40-24-40-52c0-15 11-26 25-26 9 0 15 5 15 12 0-7 6-12 15-12 14 0 25 11 25 26 0 28-40 52-40 52z"
          fill="#ea92c1"
        />
      </svg>
    );
  }

  if (tone === 'sage') {
    return (
      <svg className="stat-watermark" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="66" cy="66" r="44" fill="#a9c074" />
      </svg>
    );
  }

  return (
    <svg className="stat-watermark" viewBox="0 0 120 120" aria-hidden="true">
      <path
        d="M60 8l13 27 29-7-7 29 27 13-27 13 7 29-29-7-13 27-13-27-29 7 7-29-27-13 27-13-7-29 29 7z"
        fill="#96b7e6"
      />
    </svg>
  );
}

export default function StatCard({
  label,
  value,
  badge,
  helper,
  icon: Icon,
  tone = 'yellow',
  progress,
}) {
  const showProgress = typeof progress === 'number';
  const clamped = showProgress ? Math.max(0, Math.min(100, progress)) : 0;

  return (
    <article className={`stat-card tone-${tone}`}>
      <Watermark tone={tone} />

      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className="stat-icon" aria-hidden="true">
            <Icon size={17} strokeWidth={2.2} />
          </div>
        )}
      </div>

      <div className="stat-value-group">
        <div className="stat-value-row">
          <span className="stat-value tabular-nums">{value}</span>
          {badge && <span className="stat-pill">{badge}</span>}
        </div>

        {showProgress && (
          <div
            className="stat-progress-track"
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${label}: ${clamped}%`}
          >
            <div
              className="stat-progress-fill"
              style={{ width: `${clamped}%` }}
            />
          </div>
        )}

        {helper && <p className="stat-helper">{helper}</p>}
      </div>
    </article>
  );
}
