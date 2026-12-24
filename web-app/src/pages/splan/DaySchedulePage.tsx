import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Cloud,
  RotateCcw,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader } from '../../components';
import {
  getCompletedSlotIds,
  getScheduleBySlug,
  saveCompletedSlotIds,
  type ScheduleSlot,
} from '../../data';
import { useAuth, useToast } from '../../hooks';
import { ApiError, scheduleService } from '../../services';
import { cn } from '../../utils';

const categoryStyles: Record<
  ScheduleSlot['category'],
  { label: string; variant: 'brand' | 'accent' | 'success' | 'warning' | 'neutral' }
> = {
  study: { label: 'Study', variant: 'brand' },
  revision: { label: 'Revision', variant: 'accent' },
  practice: { label: 'Practice', variant: 'success' },
  break: { label: 'Break', variant: 'warning' },
  routine: { label: 'Routine', variant: 'neutral' },
};

export function DaySchedulePage() {
  const { day } = useParams();
  const { userId } = useAuth();
  const toast = useToast();
  const schedule = getScheduleBySlug(day);

  const [completed, setCompleted] = useState<Set<string>>(() =>
    schedule ? getCompletedSlotIds(schedule.slug, userId) : new Set()
  );
  const [syncing, setSyncing] = useState(false);

  // Sync completed tasks with existing MySQL endpoint GET /api/schedules.php?type=<day>
  useEffect(() => {
    let active = true;
    if (!schedule) return;
    setCompleted(getCompletedSlotIds(schedule.slug, userId));

    if (!userId) return;
    scheduleService
      .getSchedule<Array<{ id: string; completed?: boolean }>>(schedule.slug)
      .then((remote) => {
        if (!active || !Array.isArray(remote)) return;
        const done = new Set(remote.filter((item) => item.completed).map((item) => item.id));
        setCompleted(done);
        saveCompletedSlotIds(schedule.slug, done, userId);
      })
      .catch((err) => {
        // 404 is normal for users who haven't synced this day yet
        if (!(err instanceof ApiError && err.status === 404)) {
          // Keep localStorage copy silently
        }
      });

    return () => {
      active = false;
    };
  }, [schedule, userId]);

  if (!schedule) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<CalendarClock className="h-5 w-5" />}
          title="Schedule not found"
          description="Choose a valid day from Monday to Sunday or the Hourly Plan."
          action={
            <Link to="/splan">
              <Button size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Weekly Schedule
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const total = schedule.slots.length;
  const doneCount = completed.size;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  async function persistToBackend(nextCompleted: Set<string>) {
    if (!schedule || !userId) return;
    setSyncing(true);
    try {
      const payload = schedule.slots.map((slot) => ({
        id: slot.id,
        time: slot.time,
        title: slot.title,
        duration: slot.duration,
        completed: nextCompleted.has(slot.id),
      }));
      await scheduleService.saveSchedule(schedule.slug, payload);
    } catch {
      // Local state remains saved even if sync fails
    } finally {
      setSyncing(false);
    }
  }

  function toggleSlot(slotId: string) {
    if (!schedule) return;
    const next = new Set(completed);
    if (next.has(slotId)) {
      next.delete(slotId);
    } else {
      next.add(slotId);
      toast.success('Task marked as complete!');
    }
    setCompleted(next);
    saveCompletedSlotIds(schedule.slug, next, userId);
    void persistToBackend(next);
  }

  function handleResetDay() {
    if (!schedule) return;
    const empty = new Set<string>();
    setCompleted(empty);
    saveCompletedSlotIds(schedule.slug, empty, userId);
    void persistToBackend(empty);
    toast.info(`${schedule.label} checklist reset.`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Hourly Plan"
        title={`${schedule.label} Schedule`}
        description={schedule.tagline}
        actions={
          <>
            <Badge variant={syncing ? 'warning' : 'success'} dot>
              <Cloud className="h-3 w-3" />
              {syncing ? 'Syncing…' : 'Synced'}
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleResetDay}
              disabled={doneCount === 0}
            >
              Reset Day
            </Button>
            <Link to="/splan">
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                All Days
              </Button>
            </Link>
          </>
        }
      />

      <Card padding="sm" className="space-y-2.5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-ink dark:text-ink-dark">Daily Progress</span>
          <span className="font-semibold text-brand-600 dark:text-brand-400">
            {doneCount} / {total} completed ({pct}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-surface-dark-muted">
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-300 dark:bg-brand-400"
            style={{ width: `${pct}%` }}
          />
        </div>
      </Card>

      <div className="space-y-2.5">
        {schedule.slots.map((slot) => {
          const isDone = completed.has(slot.id);
          const cat = categoryStyles[slot.category];

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => toggleSlot(slot.id)}
              className={cn(
                'flex w-full items-center gap-4 rounded-2xl border bg-surface px-4 py-3.5 text-left shadow-sm transition-all duration-150 dark:bg-surface-dark',
                isDone
                  ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                  : 'border-line hover:border-brand-200 dark:border-line-dark dark:hover:border-brand-800'
              )}
            >
              <span className="w-20 shrink-0 rounded-lg bg-brand-50 px-2.5 py-1.5 text-center font-mono text-[11px] font-bold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                {slot.time}
              </span>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'text-sm font-bold',
                    isDone
                      ? 'text-ink-muted line-through dark:text-ink-dark-muted'
                      : 'text-ink dark:text-ink-dark'
                  )}
                >
                  {slot.title}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-muted dark:text-ink-dark-muted">
                  <Clock className="h-3 w-3" />
                  {slot.duration}
                </p>
              </div>

              <div className="hidden sm:block">
                <Badge variant={cat.variant}>{cat.label}</Badge>
              </div>

              <span
                className={cn(
                  'shrink-0 transition-colors',
                  isDone
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-line-strong dark:text-line-dark-strong'
                )}
              >
                {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
