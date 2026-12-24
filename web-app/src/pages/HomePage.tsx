import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarClock,
  Camera,
  Eye,
  FileSearch,
  FileText,
  Heart,
  MessageSquare,
  RefreshCw,
  ScanText,
  Sparkles,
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
  EmptyState,
  HorizontalBarChart,
  PageHeader,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSkeleton,
  VerticalProgressChart,
} from '../components';
import { getCompletedSlotIds, WEEKLY_SCHEDULES } from '../data';
import { useAuth } from '../hooks';
import {
  forumService,
  getApiErrorMessage,
  profileService,
  savedService,
  scanService,
  uploadService,
} from '../services';
import type {
  ForumPost,
  PastPaperRecord,
  SavedItemRecord,
  ScannedText,
  SyllabusRecord,
} from '../types';
import { resolveAvatarUrl } from '../utils';

interface ActivityRow {
  id: string;
  type: 'Syllabus' | 'Past Paper' | 'Camera Scan' | 'Saved' | 'Forum';
  title: string;
  date: string;
  timestamp: number;
  to: string;
  badgeVariant: 'brand' | 'accent' | 'success' | 'warning' | 'neutral';
}

function parseTimestamp(dateStr?: string | null): number {
  if (!dateStr) return 0;
  const normalized = dateStr.replace(' ', 'T');
  const t = Date.parse(normalized);
  return Number.isNaN(t) ? 0 : t;
}

export function HomePage() {
  const { userId, profile, setProfile } = useAuth();
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  const [scans, setScans] = useState<ScannedText[]>([]);
  const [syllabi, setSyllabi] = useState<SyllabusRecord[]>([]);
  const [pastPapers, setPastPapers] = useState<PastPaperRecord[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItemRecord[]>([]);
  const [forums, setForums] = useState<ForumPost[]>([]);

  const loadDashboard = useCallback(async (forceProfileRefresh = false) => {
    if (!userId) return;
    setLoading(true);
    setErrors([]);

    const currentProfile = profileRef.current;
    const shouldFetchProfile =
      forceProfileRefresh || !currentProfile || Number(currentProfile.id) !== Number(userId);

    const [profileRes, scansRes, syllabiRes, papersRes, savedRes, forumsRes] =
      await Promise.allSettled([
        shouldFetchProfile ? profileService.getProfile(userId) : Promise.resolve(currentProfile),
        scanService.getScannedTexts(userId),
        uploadService.getSyllabi(userId),
        uploadService.getPastPapers(userId),
        savedService.getSavedItems(userId),
        forumService.getForums(),
      ]);

    const nextErrors: string[] = [];

    if (profileRes.status === 'fulfilled') {
      if (shouldFetchProfile) setProfile(profileRes.value);
    } else {
      nextErrors.push(`Profile: ${getApiErrorMessage(profileRes.reason)}`);
    }

    if (scansRes.status === 'fulfilled') {
      setScans(scansRes.value);
    } else {
      nextErrors.push(`Scans: ${getApiErrorMessage(scansRes.reason)}`);
    }

    if (syllabiRes.status === 'fulfilled') {
      setSyllabi(syllabiRes.value);
    } else {
      nextErrors.push(`Syllabi: ${getApiErrorMessage(syllabiRes.reason)}`);
    }

    if (papersRes.status === 'fulfilled') {
      setPastPapers(papersRes.value);
    } else {
      nextErrors.push(`Past Papers: ${getApiErrorMessage(papersRes.reason)}`);
    }

    if (savedRes.status === 'fulfilled') {
      setSavedItems(savedRes.value);
    } else {
      nextErrors.push(`Saved Items: ${getApiErrorMessage(savedRes.reason)}`);
    }

    if (forumsRes.status === 'fulfilled') {
      setForums(forumsRes.value);
    } else {
      nextErrors.push(`Forum: ${getApiErrorMessage(forumsRes.reason)}`);
    }

    setErrors(nextErrors);
    setLoading(false);
  }, [userId, setProfile]);

  useEffect(() => {
    void loadDashboard(false);
  }, [loadDashboard]);

  const myForumPosts = useMemo(
    () => forums.filter((f) => Number(f.user_id) === Number(userId)),
    [forums, userId]
  );

  const studyChartData = useMemo(
    () =>
      WEEKLY_SCHEDULES.map((day) => {
        const done = getCompletedSlotIds(day.slug, userId).size;
        const total = day.slots.length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        return {
          label: day.shortLabel,
          value: pct,
          subtitle: `${day.label}: ${done}/${total} tasks completed (${pct}%)`,
        };
      }),
    [userId]
  );

  const contentChartData = useMemo(
    () => [
      { label: 'Uploaded Syllabi', value: syllabi.length, colorClass: 'bg-brand-600 dark:bg-brand-400' },
      { label: 'Past Papers', value: pastPapers.length, colorClass: 'bg-indigo-500' },
      { label: 'Camera OCR Scans', value: scans.length, colorClass: 'bg-accent-500' },
      { label: 'Saved Blueprints / PDFs', value: savedItems.length, colorClass: 'bg-emerald-500' },
      { label: 'My Forum Posts', value: myForumPosts.length, colorClass: 'bg-amber-500' },
    ],
    [syllabi.length, pastPapers.length, scans.length, savedItems.length, myForumPosts.length]
  );

  const recentActivities = useMemo<ActivityRow[]>(() => {
    const rows: ActivityRow[] = [];

    syllabi.slice(0, 4).forEach((s) => {
      rows.push({
        id: `syl-${s.id}`,
        type: 'Syllabus',
        title: s.file_name || `Syllabus #${s.id}`,
        date: s.uploaded_at,
        timestamp: parseTimestamp(s.uploaded_at),
        to: '/scan',
        badgeVariant: 'brand',
      });
    });

    pastPapers.slice(0, 4).forEach((p) => {
      rows.push({
        id: `paper-${p.id}`,
        type: 'Past Paper',
        title: p.file_name || `Past Paper #${p.id}`,
        date: p.uploaded_at,
        timestamp: parseTimestamp(p.uploaded_at),
        to: '/analyze',
        badgeVariant: 'neutral',
      });
    });

    scans.slice(0, 4).forEach((sc) => {
      rows.push({
        id: `scan-${sc.id}`,
        type: 'Camera Scan',
        title: sc.content.replace(/\s+/g, ' ').slice(0, 65) + (sc.content.length > 65 ? '…' : ''),
        date: sc.created_at,
        timestamp: parseTimestamp(sc.created_at),
        to: '/settings/data-management',
        badgeVariant: 'accent',
      });
    });

    savedItems.slice(0, 4).forEach((sv) => {
      rows.push({
        id: `saved-${sv.id}`,
        type: 'Saved',
        title: sv.item_title || `Saved ${sv.item_type} #${sv.item_id}`,
        date: sv.saved_at,
        timestamp: parseTimestamp(sv.saved_at),
        to: '/saved',
        badgeVariant: 'success',
      });
    });

    myForumPosts.slice(0, 4).forEach((f) => {
      rows.push({
        id: `forum-${f.id}`,
        type: 'Forum',
        title: f.title,
        date: f.created_at,
        timestamp: parseTimestamp(f.created_at),
        to: `/forum/${f.id}`,
        badgeVariant: 'warning',
      });
    });

    return rows.sort((a, b) => b.timestamp - a.timestamp).slice(0, 8);
  }, [syllabi, pastPapers, scans, savedItems, myForumPosts]);

  const avatarUrl = resolveAvatarUrl(profile?.avatar_path);

  const workflowActions = [
    {
      step: '01',
      to: '/scan',
      title: 'Syllabus Scanner',
      description: 'Camera OCR or upload syllabus PDF/image files.',
      icon: Camera,
      countLabel: `${syllabi.length + scans.length} recorded`,
    },
    {
      step: '02',
      to: '/analyze',
      title: 'Analyze Past Papers',
      description: 'Upload 2+ past papers for text extraction.',
      icon: FileSearch,
      countLabel: `${pastPapers.length} uploaded`,
    },
    {
      step: '03',
      to: '/blueprint/generate',
      title: 'Generate Blueprint',
      description: 'Frequency, important & predicted question PDF.',
      icon: Sparkles,
      countLabel: `${savedItems.length} saved`,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student Dashboard"
        title={profile?.username ? `Welcome back, ${profile.username}` : 'Exam Blueprint Dashboard'}
        description="Live summary of your syllabi, past papers, saved blueprints, community activity, and weekly study progress."
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void loadDashboard(true)}
            disabled={loading}
          >
            Refresh Data
          </Button>
        }
      />

      {errors.length > 0 && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">Some dashboard data could not be loaded</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => void loadDashboard(true)}>
            Retry
          </Button>
        </div>
      )}

      {/* Real User Identity Strip */}
      <Card padding="sm" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <Avatar src={avatarUrl} name={profile?.username || 'Student'} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-base font-bold text-ink dark:text-ink-dark">
                {profile?.username || 'Student Account'}
              </p>
              <Badge variant="brand">Student</Badge>
            </div>
            <p className="truncate text-xs text-ink-muted dark:text-ink-dark-muted">
              {[profile?.institution, profile?.class_department, profile?.academic_year]
                .filter(Boolean)
                .join(' · ') || profile?.email || 'Complete your academic profile'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/profile/edit">
            <Button variant="soft" size="sm">
              Edit Profile
            </Button>
          </Link>
          <Link to="/blueprints">
            <Button variant="secondary" size="sm">
              My Blueprints
            </Button>
          </Link>
        </div>
      </Card>

      {/* Live KPI Cards (Zero hardcoded numbers) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Live statistics">
        {[
          {
            label: 'Syllabi & Scans',
            value: syllabi.length + scans.length,
            sub: `${syllabi.length} files · ${scans.length} scans`,
            icon: ScanText,
            tone: 'bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300',
            to: '/scan',
          },
          {
            label: 'Past Papers',
            value: pastPapers.length,
            sub: pastPapers.length >= 2 ? 'Ready for blueprint' : 'Upload 2+ papers',
            icon: FileText,
            tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300',
            to: '/analyze',
          },
          {
            label: 'Saved Items',
            value: savedItems.length,
            sub: 'Blueprints & PDFs',
            icon: Bookmark,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
            to: '/saved',
          },
          {
            label: 'Forum Posts',
            value: forums.length,
            sub: `${myForumPosts.length} created by you`,
            icon: MessageSquare,
            tone: 'bg-accent-50 text-accent-600 dark:bg-pink-950/50 dark:text-pink-300',
            to: '/forum',
          },
        ].map(({ label, value, sub, icon: Icon, tone, to }) => (
          <Link key={label} to={to} className="block">
            <Card interactive padding="sm" className="flex h-full items-center gap-3.5">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                {loading ? (
                  <Skeleton className="h-7 w-12" />
                ) : (
                  <p className="tabular-nums text-2xl font-extrabold tracking-tight text-ink dark:text-ink-dark">
                    {value}
                  </p>
                )}
                <p className="truncate text-xs font-semibold text-ink-secondary dark:text-ink-dark-secondary">
                  {label}
                </p>
                <p className="truncate text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  {sub}
                </p>
              </div>
            </Card>
          </Link>
        ))}
      </section>

      {/* Primary 3-step Android Blueprint Workflow */}
      <section className="grid gap-4 md:grid-cols-3" aria-label="Core exam workflow">
        {workflowActions.map(({ step, to, title, description, icon: Icon, countLabel }) => (
          <Link key={to} to={to} className="group block">
            <Card interactive className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-950/70 dark:text-brand-300 dark:group-hover:bg-brand-500 dark:group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="neutral">{loading ? '…' : countLabel}</Badge>
                </div>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Step {step}
                </p>
                <h2 className="mt-0.5 text-base font-bold text-ink dark:text-ink-dark">{title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                  {description}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Card>
          </Link>
        ))}
      </section>

      {/* Live Charts Row */}
      <section className="grid gap-6 lg:grid-cols-2" aria-label="Analytics charts">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Workspace Content Breakdown</CardTitle>
              <CardDescription>Live record counts fetched from your MySQL database.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-5/6" />
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-6 w-4/5" />
              </div>
            ) : (
              <HorizontalBarChart data={contentChartData} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Weekly Study Plan Progress</CardTitle>
              <CardDescription>Task completion percentage across Monday–Sunday.</CardDescription>
            </div>
            <Link to="/splan">
              <Button variant="ghost" size="sm" leftIcon={<CalendarClock className="h-4 w-4" />}>
                Open Plan
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <VerticalProgressChart data={studyChartData} />
          </CardContent>
        </Card>
      </section>

      {/* Recent Activities Table + Trending Forum */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-ink dark:text-ink-dark">
              Recent Activity
            </h2>
            <Link
              to="/settings/data-management"
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Manage Data &rarr;
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={4} />
          ) : recentActivities.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No activity yet"
              description="Scan your first syllabus or upload past papers to see your real activity timeline here."
              action={
                <Link to="/scan">
                  <Button size="sm">Start Scanning</Button>
                </Link>
              }
            />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <tr>
                    <TableHeaderCell>Type</TableHeaderCell>
                    <TableHeaderCell>Item</TableHeaderCell>
                    <TableHeaderCell>Timestamp</TableHeaderCell>
                    <TableHeaderCell className="text-right">Action</TableHeaderCell>
                  </tr>
                </TableHead>
                <TableBody>
                  {recentActivities.map((row) => (
                    <TableRow key={row.id} interactive>
                      <TableCell>
                        <Badge variant={row.badgeVariant}>{row.type}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[260px] truncate font-medium text-ink dark:text-ink-dark">
                        {row.title}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                        {row.date}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          to={row.to}
                          className="text-xs font-bold text-brand-600 hover:underline dark:text-brand-400"
                        >
                          View
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-ink dark:text-ink-dark">
              Latest Discussions
            </h2>
            <Link
              to="/forum"
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              View All &rarr;
            </Link>
          </div>

          <Card padding="none" className="divide-y divide-line overflow-hidden dark:divide-line-dark">
            {loading ? (
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ) : forums.length === 0 ? (
              <div className="p-6 text-center text-xs text-ink-muted dark:text-ink-dark-muted">
                No forum discussions yet.
              </div>
            ) : (
              forums.slice(0, 4).map((post) => (
                <Link
                  key={post.id}
                  to={`/forum/${post.id}`}
                  className="block p-4 transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-950/25"
                >
                  <p className="line-clamp-1 text-sm font-bold text-ink dark:text-ink-dark">
                    {post.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted dark:text-ink-dark-muted">
                    by {post.username}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {Number(post.like_count ?? 0)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {post.replies_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {post.view_count}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}
