import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Clock } from 'lucide-react';
import { Badge, Button, Card, PageHeader } from '../../components';
import { getCompletedSlotIds, HOURLY_PLAN, WEEKLY_SCHEDULES } from '../../data';
import { useAuth } from '../../hooks';
import { cn } from '../../utils';

export function SplanPage() {
  const { userId } = useAuth();
  const hourlyDone = getCompletedSlotIds(HOURLY_PLAN.slug, userId).size;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Study Planner"
        title="Weekly Schedule"
        description="Follow a structured Monday–Sunday study routine and check off completed hourly sessions."
        actions={
          <Link to="/splan/hourly">
            <Button size="sm" leftIcon={<Clock className="h-4 w-4" />}>
              Open Hourly Plan ({hourlyDone}/{HOURLY_PLAN.slots.length})
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WEEKLY_SCHEDULES.map((day) => {
          const completed = getCompletedSlotIds(day.slug, userId).size;
          const total = day.slots.length;
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

          return (
            <Link key={day.slug} to={`/splan/${day.slug}`} className="group block">
              <Card
                interactive
                className={cn('flex h-full flex-col justify-between border-l-4', day.accentClass)}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={cn('rounded-lg px-2.5 py-1 text-xs font-bold', day.badgeClass)}>
                      {day.shortLabel}
                    </span>
                    <Badge variant={pct === 100 ? 'success' : 'neutral'}>
                      {completed}/{total} done
                    </Badge>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-ink dark:text-ink-dark">
                    {day.label}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted dark:text-ink-dark-muted">
                    {day.tagline}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-surface-dark-muted">
                    <div
                      className="h-full rounded-full bg-brand-600 transition-all duration-300 dark:bg-brand-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {total} time blocks
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
