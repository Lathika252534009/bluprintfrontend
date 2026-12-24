import React from 'react';
import { cn } from '../../utils';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface/70 px-6 py-12 text-center dark:border-line-dark-strong dark:bg-surface-dark/60',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-bold text-ink dark:text-ink-dark">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-muted dark:text-ink-dark-muted">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
