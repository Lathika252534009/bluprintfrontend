import { cn } from '../../utils';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1 shadow-sm dark:border-line-dark">
        <img
          src="/logo.jpeg"
          alt="Blueprint logo"
          width={28}
          height={28}
          decoding="async"
          className="h-full w-full object-contain"
        />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-[15px] font-extrabold tracking-tight text-ink dark:text-ink-dark">
            Blueprint
          </p>
          <p className="text-[11px] font-medium text-ink-muted dark:text-ink-dark-muted">
            Scan &middot; Analyze &middot; Predict
          </p>
        </div>
      )}
    </div>
  );
}
