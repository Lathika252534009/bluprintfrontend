import { cn } from '../../utils';

export interface BarDatum {
  label: string;
  value: number;
  colorClass: string;
}

export function HorizontalBarChart({ data }: { data: BarDatum[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="space-y-3.5" role="img" aria-label="Workspace content breakdown chart">
      {data.map((item) => {
        const pct = item.value === 0 ? 0 : Math.max(4, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-secondary dark:text-ink-dark-secondary">
                {item.label}
              </span>
              <span className="font-mono font-bold text-ink dark:text-ink-dark">
                {item.value}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-surface-dark-muted">
              <div
                className={cn('h-full rounded-full transition-all duration-500 ease-out', item.colorClass)}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface ColumnDatum {
  label: string;
  value: number; // 0-100 percentage
  subtitle?: string;
}

export function VerticalProgressChart({ data }: { data: ColumnDatum[] }) {
  return (
    <div
      className="flex h-44 items-end justify-between gap-2 pt-4 sm:gap-3"
      role="img"
      aria-label="Weekly study plan completion chart"
    >
      {data.map((item) => {
        const heightPct = Math.max(0, Math.min(100, item.value));
        return (
          <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="font-mono text-[10px] font-bold text-ink-muted dark:text-ink-dark-muted">
              {heightPct}%
            </span>
            <div
              className="relative flex h-28 w-full max-w-[34px] items-end overflow-hidden rounded-lg bg-surface-muted dark:bg-surface-dark-muted"
              title={item.subtitle || `${item.label}: ${heightPct}%`}
            >
              <div
                className={cn(
                  'w-full rounded-lg transition-all duration-500 ease-out',
                  heightPct === 100
                    ? 'bg-emerald-500'
                    : heightPct > 0
                      ? 'bg-brand-600 dark:bg-brand-400'
                      : 'bg-transparent'
                )}
                style={{ height: `${heightPct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-ink-secondary dark:text-ink-dark-secondary">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
