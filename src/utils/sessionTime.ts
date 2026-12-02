import type { CohortFormat } from '@/types';

const DAY_MS = 24 * 60 * 60 * 1000;

const dayFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const zoneFormat = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' });

const localDayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** "Mon, 26 Oct · 7:00 PM – 9:00 PM GMT+3", in the viewer's own time zone. */
export function formatSessionWindow(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime())) return '';
  const zone = zoneFormat.formatToParts(start).find((p) => p.type === 'timeZoneName')?.value ?? '';
  const day = dayFormat.format(start);
  const range = Number.isNaN(end.getTime())
    ? timeFormat.format(start)
    : `${timeFormat.format(start)} – ${timeFormat.format(end)}`;
  return `${day} · ${range}${zone ? ` ${zone}` : ''}`;
}

/** Group heading for a list of classes: "Today", "Tomorrow" or "Mon, 26 Oct". */
export function dayHeading(iso: string, now: number = Date.now()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date(now);
  const tomorrow = new Date(now + DAY_MS);
  if (localDayKey(date) === localDayKey(today)) return 'Today';
  if (localDayKey(date) === localDayKey(tomorrow)) return 'Tomorrow';
  return dayFormat.format(date);
}

/** "in 12 days" / "in 1 day" for classes more than 24 h away. */
export function daysUntilLabel(iso: string, now: number = Date.now()): string {
  const days = Math.max(1, Math.floor((new Date(iso).getTime() - now) / DAY_MS));
  return `in ${days} ${days === 1 ? 'day' : 'days'}`;
}

export function formatLabel(format?: CohortFormat | null, memberCount?: number | null) {
  if (format === 'ONE_TO_ONE') return '1-to-1';
  if (format === 'ONE_TO_THREE' || format === 'ONE_TO_FIVE') {
    const base = format === 'ONE_TO_THREE' ? '1-to-3 group' : '1-to-5 group';
    return memberCount ? `${base} · ${memberCount} enrolled` : base;
  }
  return null;
}

export const isGroupFormat = (format?: CohortFormat | null) =>
  format === 'ONE_TO_THREE' || format === 'ONE_TO_FIVE';
