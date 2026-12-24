import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Camera,
  ChevronRight,
  Crown,
  GraduationCap,
  Layers,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeader,
  Skeleton,
} from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, profileService } from '../../services';
import type { LocalStats } from '../../types';
import { getLocalStats, resolveAvatarUrl } from '../../utils';

export function ProfilePage() {
  const { userId, profile, setProfile } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(!profile);
  const [cacheVersion, setCacheVersion] = useState(0);
  const [stats, setStats] = useState<LocalStats>(() =>
    userId
      ? getLocalStats(userId)
      : { blueprintCount: 0, scanCount: 0, daysActive: 0, lastLoginDate: null }
  );

  const loadProfile = useCallback(async (forceRefresh = false) => {
    if (!userId) return;
    setStats(getLocalStats(userId));
    if (!forceRefresh && profile && Number(profile.id) === Number(userId)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await profileService.getProfile(userId);
      setProfile(data);
      if (forceRefresh) setCacheVersion((v) => v + 1);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [userId, profile, setProfile, toast]);

  useEffect(() => {
    void loadProfile(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const avatarUrl = useMemo(() => {
    const base = resolveAvatarUrl(profile?.avatar_path);
    if (!base || cacheVersion === 0) return base;
    return `${base}${base.includes('?') ? '&' : '?'}v=${cacheVersion}`;
  }, [profile?.avatar_path, cacheVersion]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Manage your student details, avatar, and local activity statistics."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => void loadProfile(true)}
              disabled={loading}
            >
              Refresh
            </Button>
            <Link to="/profile/edit">
              <Button size="sm" leftIcon={<Pencil className="h-4 w-4" />}>
                Edit Profile
              </Button>
            </Link>
          </>
        }
      />

      {/* Profile Header Card */}
      <Card padding="lg">
        {loading && !profile ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Avatar src={avatarUrl} name={profile?.username} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-ink dark:text-ink-dark">
                    {profile?.username || 'Student'}
                  </h2>
                  <Badge variant="brand">Student</Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted dark:text-ink-dark-muted">
                  <Mail className="h-4 w-4" />
                  {profile?.email || 'No email on file'}
                </p>
                {profile?.bio && (
                  <p className="mt-2 max-w-xl text-sm text-ink-secondary dark:text-ink-dark-secondary">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Stats Row mirroring Android ProfileActivity */}
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Activity statistics">
        <Card padding="sm" className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <p className="tabular-nums text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-300">
              {stats.blueprintCount}
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-ink-dark-muted">
              Blueprints Generated
            </p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-600 dark:bg-pink-950/50 dark:text-pink-300">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <p className="tabular-nums text-2xl font-extrabold tracking-tight text-accent-600 dark:text-pink-300">
              {stats.scanCount}
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-ink-dark-muted">
              Scans Completed
            </p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="tabular-nums text-2xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-300">
              {stats.daysActive}
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-ink-dark-muted">
              Days Active
            </p>
          </div>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Academic Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Academic Information</CardTitle>
              <CardDescription>Your saved student profile details.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface-muted/50 p-3.5 dark:border-line-dark dark:bg-surface-dark-muted/50">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                <Phone className="h-3.5 w-3.5" /> Phone
              </p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-ink-dark">
                {profile?.phone || 'Not provided'}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-muted/50 p-3.5 dark:border-line-dark dark:bg-surface-dark-muted/50">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                <Building2 className="h-3.5 w-3.5" /> Institution
              </p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-ink-dark">
                {profile?.institution || 'Not provided'}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-muted/50 p-3.5 dark:border-line-dark dark:bg-surface-dark-muted/50">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                <GraduationCap className="h-3.5 w-3.5" /> Class / Department
              </p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-ink-dark">
                {profile?.class_department || 'Not provided'}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-muted/50 p-3.5 dark:border-line-dark dark:bg-surface-dark-muted/50">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                <Calendar className="h-3.5 w-3.5" /> Academic Year
              </p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-ink-dark">
                {profile?.academic_year || 'Not provided'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="flex flex-col justify-between">
          <div>
            <CardTitle>Quick Actions</CardTitle>
            <div className="mt-4 space-y-2.5">
              <Link
                to="/profile/edit"
                className="flex items-center justify-between rounded-xl border border-line px-3.5 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand-200 hover:bg-brand-50/50 dark:border-line-dark dark:text-ink-dark dark:hover:border-brand-800 dark:hover:bg-brand-950/30"
              >
                <span className="flex items-center gap-2.5">
                  <Pencil className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                  Edit Profile
                </span>
                <ChevronRight className="h-4 w-4 text-ink-muted" />
              </Link>
              <Link
                to="/subscription"
                className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100/70 dark:border-brand-800/60 dark:bg-brand-950/50 dark:text-brand-300"
              >
                <span className="flex items-center gap-2.5">
                  <Crown className="h-4 w-4" />
                  Subscription Premium
                </span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-ink-muted dark:text-ink-dark-muted">
            Activity counts are stored in this browser to track your study streak.
          </p>
        </Card>
      </div>
    </div>
  );
}
