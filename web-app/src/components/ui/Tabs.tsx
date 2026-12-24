import React from 'react';
import { cn } from '../../utils';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string>({ options, value, onChange, className }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'scrollbar-none inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-xl border border-line bg-surface-muted/90 p-1 dark:border-line-dark dark:bg-surface-dark-muted/90',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 sm:text-[13px]',
              active
                ? 'bg-surface text-brand-700 shadow-sm ring-1 ring-line/80 dark:bg-surface-dark dark:text-brand-300 dark:ring-line-dark'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted dark:hover:text-ink-dark'
            )}
          >
            {opt.icon && <span className="inline-flex shrink-0">{opt.icon}</span>}
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={cn(
                  'tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300'
                    : 'bg-line/70 text-ink-secondary dark:bg-line-dark dark:text-ink-dark-secondary'
                )}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
