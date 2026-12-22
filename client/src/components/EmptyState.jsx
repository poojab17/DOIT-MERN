import { Sparkles } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  variant = 'default',
  action,
}) {
  return (
    <div
      className="state-container"
      role={variant === 'error' ? 'alert' : undefined}
    >
      <div
        className={`state-icon ${variant === 'error' ? 'error' : ''}`}
        aria-hidden="true"
      >
        <Icon size={24} strokeWidth={2.1} />
      </div>
      <h3 className="state-title">{title}</h3>
      {description && <p className="state-description">{description}</p>}
      {action && <div className="state-actions">{action}</div>}
    </div>
  );
}
