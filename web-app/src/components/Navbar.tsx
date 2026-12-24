import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronRight, Menu, Moon, Settings, Sun } from 'lucide-react';
import { useAuth, useTheme } from '../hooks';
import { cn, resolveBackendAssetUrl } from '../utils';
import { MOBILE_BOTTOM_NAV } from './navigation';
import { Avatar, BrandLogo } from './ui';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

function getRouteContext(pathname: string): { section: string; page: string } {
  if (pathname.startsWith('/scan/camera')) return { section: 'Workflow', page: 'Camera OCR Scan' };
  if (pathname.startsWith('/scan/upload')) return { section: 'Workflow', page: 'Upload Syllabus' };
  if (pathname.startsWith('/scan')) return { section: 'Workflow', page: 'Syllabus Scanner' };
  if (pathname.startsWith('/analyze')) return { section: 'Workflow', page: 'Past Papers' };
  if (pathname.startsWith('/blueprint/generate'))
    return { section: 'Workflow', page: 'Generate Blueprint' };
  if (pathname.startsWith('/blueprint/')) return { section: 'Library', page: 'Blueprint Viewer' };
  if (pathname.startsWith('/blueprints')) return { section: 'Workflow', page: 'My Blueprints' };
  if (pathname.startsWith('/ml-insights')) return { section: 'Workflow', page: 'ML Bridge' };
  if (pathname.startsWith('/forum/new')) return { section: 'Community', page: 'New Discussion' };
  if (pathname.startsWith('/forum/')) return { section: 'Community', page: 'Thread' };
  if (pathname.startsWith('/forum')) return { section: 'Community', page: 'Forum' };
  if (pathname.startsWith('/splan/')) return { section: 'Workspace', page: 'Daily Schedule' };
  if (pathname.startsWith('/splan')) return { section: 'Workspace', page: 'Study Plan' };
  if (pathname.startsWith('/saved')) return { section: 'Workspace', page: 'Saved Library' };
  if (pathname.startsWith('/profile/edit')) return { section: 'Account', page: 'Edit Profile' };
  if (pathname.startsWith('/profile')) return { section: 'Account', page: 'Profile' };
  if (pathname.startsWith('/subscription')) return { section: 'Account', page: 'Premium Plan' };
  if (pathname.startsWith('/settings/change-password'))
    return { section: 'Settings', page: 'Change Password' };
  if (pathname.startsWith('/settings/data-management'))
    return { section: 'Settings', page: 'Data Management' };
  if (pathname.startsWith('/settings/privacy-policy'))
    return { section: 'Settings', page: 'Privacy Policy' };
  if (pathname.startsWith('/settings/help-center'))
    return { section: 'Settings', page: 'Help Center' };
  if (pathname.startsWith('/settings/about')) return { section: 'Settings', page: 'About' };
  if (pathname.startsWith('/settings')) return { section: 'Account', page: 'Settings' };
  return { section: 'Workspace', page: 'Dashboard' };
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { profile, isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const avatarUrl = resolveBackendAssetUrl(profile?.avatar_path);
  const ctx = getRouteContext(pathname);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/85 bg-surface/85 backdrop-blur-md dark:border-line-dark dark:bg-surface-dark/85">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile drawer button & logo */}
          <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="rounded-xl p-2 text-ink-secondary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-ink-dark-secondary dark:hover:bg-surface-dark-muted"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/dashboard" className="shrink-0">
              <BrandLogo />
            </Link>
          </div>

          {/* Desktop breadcrumb context */}
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 text-xs font-medium lg:flex"
          >
            <span className="text-ink-muted dark:text-ink-dark-muted">{ctx.section}</span>
            <ChevronRight className="h-3.5 w-3.5 text-line-strong dark:text-line-dark-strong" />
            <span className="font-bold text-ink dark:text-ink-dark">{ctx.page}</span>
          </nav>

          {/* Right controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-ink-secondary transition-colors hover:border-line hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-ink-dark-secondary dark:hover:border-line-dark dark:hover:bg-surface-dark-muted"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/settings"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-ink-secondary transition-colors hover:border-line hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-ink-dark-secondary dark:hover:border-line-dark dark:hover:bg-surface-dark-muted"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </Link>

            <div className="mx-1 hidden h-5 w-px bg-line sm:block dark:bg-line-dark" />

            {isAuthenticated ? (
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-surface-dark-muted"
              >
                <Avatar src={avatarUrl} name={profile?.username || 'Student'} size="sm" />
                <div className="hidden max-w-[140px] text-left leading-tight sm:block">
                  <p className="truncate text-xs font-bold text-ink dark:text-ink-dark">
                    {profile?.username || 'Student'}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted dark:text-ink-dark-muted">
                    {profile?.institution || profile?.email || 'Student Account'}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="hidden rounded-xl px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted sm:inline-flex dark:text-ink-dark-secondary dark:hover:bg-surface-dark-muted"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-line bg-surface/95 px-2 pt-1.5 backdrop-blur-md md:hidden dark:border-line-dark dark:bg-surface-dark/95"
        aria-label="Mobile bottom navigation"
      >
        {MOBILE_BOTTOM_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors',
                isActive
                  ? 'text-brand-600 dark:text-brand-300'
                  : 'text-ink-muted dark:text-ink-dark-muted'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute -top-1.5 h-0.5 w-6 rounded-full bg-brand-600 dark:bg-brand-400" />
                )}
                <Icon className="h-[19px] w-[19px]" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
