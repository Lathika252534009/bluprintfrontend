export interface ScheduleSlot {
  id: string;
  time: string;
  title: string;
  duration: string;
  category: 'routine' | 'study' | 'break' | 'revision' | 'practice';
}

export interface DaySchedule {
  slug: DaySlug;
  label: string;
  shortLabel: string;
  tagline: string;
  accentClass: string;
  badgeClass: string;
  slots: ScheduleSlot[];
}

export type DaySlug =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'
  | 'hourly';

const MON_WED_FRI_SLOTS: Omit<ScheduleSlot, 'id'>[] = [
  { time: '06:00 AM', title: 'Wake Up & Morning Routine', duration: '60 minutes', category: 'routine' },
  { time: '07:00 AM', title: 'Breakfast & Get Ready', duration: '60 minutes', category: 'routine' },
  { time: '08:00 AM', title: 'Review Previous Week', duration: '60 minutes', category: 'revision' },
  { time: '09:00 AM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '10:30 AM', title: 'Short Break', duration: '30 minutes', category: 'break' },
  { time: '11:00 AM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '12:30 PM', title: 'Lunch Break', duration: '60 minutes', category: 'routine' },
  { time: '01:30 PM', title: 'Quick Revision', duration: '30 minutes', category: 'revision' },
  { time: '02:00 PM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '03:30 PM', title: 'Tea Break & Relax', duration: '30 minutes', category: 'break' },
  { time: '04:00 PM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '05:30 PM', title: 'Evening Break', duration: '30 minutes', category: 'break' },
  { time: '06:00 PM', title: 'Practice Problems', duration: '60 minutes', category: 'practice' },
  { time: '07:00 PM', title: 'Dinner Time', duration: '60 minutes', category: 'routine' },
  { time: '08:00 PM', title: 'Revision & Notes', duration: '60 minutes', category: 'revision' },
  { time: '09:00 PM', title: 'Free Time & Relax', duration: '60 minutes', category: 'break' },
  { time: '10:00 PM', title: 'Night Routine & Sleep', duration: '60 minutes', category: 'routine' },
];

const TUE_THU_SLOTS: Omit<ScheduleSlot, 'id'>[] = [
  { time: '06:15 AM', title: 'Wake Up Fresh', duration: '60 minutes', category: 'routine' },
  { time: '07:15 AM', title: 'Breakfast & Prep', duration: '60 minutes', category: 'routine' },
  { time: '08:15 AM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '09:45 AM', title: 'Short Break', duration: '30 minutes', category: 'break' },
  { time: '10:15 AM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '11:45 AM', title: 'Pre-lunch Break', duration: '15 minutes', category: 'break' },
  { time: '12:00 PM', title: 'Lunch Break', duration: '60 minutes', category: 'routine' },
  { time: '01:00 PM', title: 'Quick Review', duration: '30 minutes', category: 'revision' },
  { time: '01:30 PM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '03:00 PM', title: 'Tea Break & Relax', duration: '30 minutes', category: 'break' },
  { time: '03:30 PM', title: 'Study Time', duration: '90 minutes', category: 'study' },
  { time: '05:00 PM', title: 'Practice Activity', duration: '30 minutes', category: 'practice' },
  { time: '05:30 PM', title: 'Cross Subject Revision', duration: '90 minutes', category: 'revision' },
  { time: '07:00 PM', title: 'Dinner Time', duration: '60 minutes', category: 'routine' },
  { time: '08:00 PM', title: 'Revision & Notes', duration: '75 minutes', category: 'revision' },
  { time: '09:15 PM', title: 'Relax & Hobby', duration: '45 minutes', category: 'break' },
  { time: '10:00 PM', title: 'Sleep Preparation', duration: '45 minutes', category: 'routine' },
];

const SATURDAY_SLOTS: Omit<ScheduleSlot, 'id'>[] = [
  { time: '07:00 AM', title: 'Late Wake Up', duration: '60 minutes', category: 'routine' },
  { time: '08:00 AM', title: 'Leisurely Breakfast', duration: '60 minutes', category: 'routine' },
  { time: '09:00 AM', title: 'Prepare for Study', duration: '30 minutes', category: 'routine' },
  { time: '09:30 AM', title: 'Complete Week Revision', duration: '120 minutes', category: 'revision' },
  { time: '11:30 AM', title: 'Long Break & Snack', duration: '30 minutes', category: 'break' },
  { time: '12:00 PM', title: 'Weak Topics Focus', duration: '90 minutes', category: 'study' },
  { time: '01:30 PM', title: 'Lunch Break', duration: '60 minutes', category: 'routine' },
];

const SUNDAY_SLOTS: Omit<ScheduleSlot, 'id'>[] = [
  { time: '08:00 AM', title: 'Relaxed Wake Up', duration: '60 minutes', category: 'routine' },
  { time: '09:00 AM', title: 'Special Breakfast', duration: '60 minutes', category: 'routine' },
  { time: '10:00 AM', title: 'Light Topic Review', duration: '90 minutes', category: 'revision' },
  { time: '11:30 AM', title: 'Break & Refresh', duration: '30 minutes', category: 'break' },
  { time: '12:00 PM', title: 'Concept Clarification', duration: '90 minutes', category: 'study' },
  { time: '01:30 PM', title: 'Sunday Lunch', duration: '90 minutes', category: 'routine' },
  { time: '03:00 PM', title: 'Weekly Doubt Session', duration: '90 minutes', category: 'practice' },
  { time: '04:30 PM', title: 'Snack & Walk', duration: '30 minutes', category: 'break' },
  { time: '05:00 PM', title: 'Next Week Planning', duration: '60 minutes', category: 'revision' },
  { time: '06:00 PM', title: 'Free Time / Hobby', duration: '60 minutes', category: 'break' },
  { time: '07:00 PM', title: 'Dinner Time', duration: '60 minutes', category: 'routine' },
  { time: '08:00 PM', title: 'Light Reading', duration: '60 minutes', category: 'study' },
  { time: '09:00 PM', title: 'Relaxation Time', duration: '60 minutes', category: 'break' },
  { time: '10:00 PM', title: 'Early Sleep for Week', duration: '60 minutes', category: 'routine' },
];

function attachIds(slug: DaySlug, raw: Omit<ScheduleSlot, 'id'>[]): ScheduleSlot[] {
  return raw.map((slot, idx) => ({ ...slot, id: `${slug}_task_${idx}` }));
}

export const WEEKLY_SCHEDULES: DaySchedule[] = [
  {
    slug: 'monday',
    label: 'Monday',
    shortLabel: 'MON',
    tagline: 'Deep focus & weekly kickoff',
    accentClass: 'border-l-brand-600',
    badgeClass: 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300',
    slots: attachIds('monday', MON_WED_FRI_SLOTS),
  },
  {
    slug: 'tuesday',
    label: 'Tuesday',
    shortLabel: 'TUE',
    tagline: 'Cross-subject revision & drills',
    accentClass: 'border-l-indigo-500',
    badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    slots: attachIds('tuesday', TUE_THU_SLOTS),
  },
  {
    slug: 'wednesday',
    label: 'Wednesday',
    shortLabel: 'WED',
    tagline: 'Core study blocks & practice',
    accentClass: 'border-l-violet-500',
    badgeClass: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    slots: attachIds('wednesday', MON_WED_FRI_SLOTS),
  },
  {
    slug: 'thursday',
    label: 'Thursday',
    shortLabel: 'THU',
    tagline: 'Practice activities & synthesis',
    accentClass: 'border-l-fuchsia-500',
    badgeClass: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950/70 dark:text-fuchsia-300',
    slots: attachIds('thursday', TUE_THU_SLOTS),
  },
  {
    slug: 'friday',
    label: 'Friday',
    shortLabel: 'FRI',
    tagline: 'Problem solving & consolidation',
    accentClass: 'border-l-accent-500',
    badgeClass: 'bg-accent-50 text-accent-600 dark:bg-pink-950/60 dark:text-pink-300',
    slots: attachIds('friday', MON_WED_FRI_SLOTS),
  },
  {
    slug: 'saturday',
    label: 'Saturday',
    shortLabel: 'SAT',
    tagline: 'Full-week revision & weak topics',
    accentClass: 'border-l-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    slots: attachIds('saturday', SATURDAY_SLOTS),
  },
  {
    slug: 'sunday',
    label: 'Sunday',
    shortLabel: 'SUN',
    tagline: 'Light review, doubts & planning',
    accentClass: 'border-l-amber-500',
    badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    slots: attachIds('sunday', SUNDAY_SLOTS),
  },
];

export const HOURLY_PLAN: DaySchedule = {
  slug: 'hourly',
  label: 'Hourly Plan',
  shortLabel: 'DAY',
  tagline: 'Standard weekday hourly checklist',
  accentClass: 'border-l-brand-600',
  badgeClass: 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300',
  slots: attachIds('hourly', MON_WED_FRI_SLOTS),
};

export function getScheduleBySlug(slug?: string): DaySchedule | null {
  if (!slug) return null;
  const normalized = slug.toLowerCase();
  if (normalized === 'hourly') return HOURLY_PLAN;
  return WEEKLY_SCHEDULES.find((d) => d.slug === normalized) ?? null;
}

export function getCompletedSlotIds(slug: DaySlug, userId?: number | null): Set<string> {
  const key = `blueprint_schedule_done_${userId ?? 'guest'}_${slug}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

export function saveCompletedSlotIds(
  slug: DaySlug,
  ids: Set<string>,
  userId?: number | null
): void {
  const key = `blueprint_schedule_done_${userId ?? 'guest'}_${slug}`;
  localStorage.setItem(key, JSON.stringify(Array.from(ids)));
}
