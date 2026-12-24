import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Skeleton } from '../components';
import { useAuth } from '../hooks';
import type { UserRole } from '../store/AuthContext';

interface ProtectedRouteProps {
  enabled?: boolean;
  allowedRoles?: UserRole[];
}

/**
 * Protects authenticated routes and supports role-based checks.
 * Note: The existing PHP users table has a single role ('student').
 */
export function ProtectedRoute({ enabled = true, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isCheckingSession, role } = useAuth();
  const location = useLocation();

  if (!enabled) {
    return <Outlet />;
  }

  if (isAuthenticated && isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-canvas-dark">
        <div className="w-full max-w-sm space-y-3 rounded-2xl border border-line bg-surface p-6 shadow-card dark:border-line-dark dark:bg-surface-dark">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

/**
 * Redirects already logged-in users away from public auth pages (Login / Sign Up).
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, isCheckingSession } = useAuth();

  if (isAuthenticated && !isCheckingSession) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
