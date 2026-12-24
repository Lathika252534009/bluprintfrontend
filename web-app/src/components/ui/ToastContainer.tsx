import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../../hooks';
import type { ToastVariant } from '../../store/ToastContext';
import { cn } from '../../utils';

const variantConfig: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; ring: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle2,
    ring: 'border-emerald-200 dark:border-emerald-800/70',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    icon: XCircle,
    ring: 'border-rose-200 dark:border-rose-800/70',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'border-amber-200 dark:border-amber-800/70',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    icon: Info,
    ring: 'border-brand-200 dark:border-brand-800/70',
    iconColor: 'text-brand-600 dark:text-brand-400',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-20 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 md:bottom-5 md:right-5"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const cfg = variantConfig[toast.variant];
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'animate-slide-in-right pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface p-3.5 shadow-elevated dark:bg-surface-dark',
              cfg.ring
            )}
          >
            <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', cfg.iconColor)} />
            <div className="min-w-0 flex-1">
              {toast.title && (
                <p className="text-sm font-semibold text-ink dark:text-ink-dark">{toast.title}</p>
              )}
              <p className="text-xs leading-relaxed text-ink-secondary dark:text-ink-dark-secondary">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
