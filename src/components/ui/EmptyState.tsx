interface EmptyStateProps {
  emoji?: string;
  title: string;
  text: string;
  action?: React.ReactNode;
}

export function EmptyState({ emoji = '', title, text, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      {emoji && <div className="empty-state-emoji">{emoji}</div>}
      <div className="empty-state-title font-display">{title}</div>
      <div className="empty-state-text">{text}</div>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
