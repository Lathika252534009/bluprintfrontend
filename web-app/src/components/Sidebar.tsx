import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Crown, LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useAuth, useToast } from '../hooks';
import { cn } from '../utils';
import { ACCOUNT_NAV, COMMUNITY_NAV, PRIMARY_NAV, type NavItem } from './navigation';
import { BrandLogo, ConfirmDialog } from './ui';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarGroup({
  title,
  items,
  collapsed,
  onNavigate,
}: {
  title: string;
  items: NavItem[];
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-0.5">
      {!collapsed && (
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.09em] text-ink-muted/80 dark:text-ink-dark-muted/80">
          {title}
        </p>
      )}
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40',
              collapsed && 'justify-center px-0',
              isActive
                ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                : 'text-ink-secondary hover:bg-surface-muted/80 hover:text-ink dark:text-ink-dark-secondary dark:hover:bg-surface-dark-muted/80 dark:hover:text-ink-dark'
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && !collapsed && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-600 dark:bg-brand-400" />
              )}
              <Icon
                className={cn(
                  'h-[17px] w-[17px] shrink-0 transition-colors',
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-ink-muted group-hover:text-ink dark:text-ink-dark-muted dark:group-hover:text-ink-dark'
                )}
              />
              {!collapsed && <span className="truncate">{label}</span>}
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  function handleLogout() {
    logout();
    setConfirmLogout(false);
    onCloseMobile();
    toast.info('You have been signed out.', 'Logged Out');
    navigate('/login', { replace: true });
  }

  const sidebarBody = (isMobile = false) => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-line/85 px-4 dark:border-line-dark',
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <NavLink to="/dashboard" onClick={isMobile ? onCloseMobile : undefined}>
          <BrandLogo compact={collapsed && !isMobile} />
        </NavLink>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Sidebar navigation">
        <SidebarGroup
          title="Workflow"
          items={PRIMARY_NAV}
          collapsed={collapsed && !isMobile}
          onNavigate={isMobile ? onCloseMobile : undefined}
        />
        <SidebarGroup
          title="Workspace"
          items={COMMUNITY_NAV}
          collapsed={collapsed && !isMobile}
          onNavigate={isMobile ? onCloseMobile : undefined}
        />
        <SidebarGroup
          title="Account"
          items={ACCOUNT_NAV}
          collapsed={collapsed && !isMobile}
          onNavigate={isMobile ? onCloseMobile : undefined}
        />
      </nav>

      {/* Bottom upgrade card / sign out / expand button */}
      <div className="shrink-0 space-y-2 border-t border-line/85 p-3 dark:border-line-dark">
        {collapsed && !isMobile ? (
          <>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="flex h-9 w-full items-center justify-center rounded-xl text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex h-9 w-full items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <NavLink
              to="/subscription"
              onClick={isMobile ? onCloseMobile : undefined}
              className="flex items-center gap-3 rounded-xl border border-brand-200/70 bg-brand-50/60 p-2.5 transition-colors hover:bg-brand-100/60 dark:border-brand-800/50 dark:bg-brand-950/40 dark:hover:bg-brand-950/70"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
                <Crown className="h-4 w-4" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold text-ink dark:text-ink-dark">
                  Blueprint Premium
                </p>
                <p className="truncate text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  &#8377;100 / month &middot; View plan
                </p>
              </div>
            </NavLink>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/35"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-line/85 bg-surface transition-[width] duration-200 ease-out lg:block dark:border-line-dark dark:bg-surface-dark',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {sidebarBody(false)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-ink/40 backdrop-blur-[2px] dark:bg-black/60"
            onClick={onCloseMobile}
          />
          <aside className="animate-fade-in fixed inset-y-0 left-0 w-72 max-w-[84vw] border-r border-line bg-surface shadow-elevated dark:border-line-dark dark:bg-surface-dark">
            {sidebarBody(true)}
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Sign out of Blueprint?"
        description="Your session will be cleared from this browser. You can sign back in anytime."
        confirmLabel="Sign out"
        danger
      />
    </>
  );
}
