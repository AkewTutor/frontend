import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { ROUTES } from '@/constants';
import type { SessionListItem } from '@/hooks/useSessions';
import { formatSessionWindow } from '@/utils/sessionTime';

function shift(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}
const longDate = (date: Date) =>
  date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
export default function WeekSchedule({
  scheduleUrl = ROUTES.STUDENT_UPCOMING_CLASSES,
  classUrl,
  sessions,
  total,
}: {
  scheduleUrl?: string;
  classUrl?: (session: SessionListItem) => string;
  sessions: SessionListItem[];
  total: number;
}) {
  const today = new Date();
  const [selected, setSelected] = useState(() =>
    sessions.length ? new Date(sessions[0].scheduledStart) : today
  );
  const first = shift(selected, -((selected.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => shift(first, i));
  const onDay = (day: Date) =>
    sessions.filter(
      (session) => new Date(session.scheduledStart).toDateString() === day.toDateString()
    );
  const classes = onDay(selected);
  return (
    <section className="overview-panel">
      <div className="panel-heading">
        <h2>Schedule</h2>
        <Link aria-label="View schedule" to={scheduleUrl}>
          View all <ArrowRight size={15} />
        </Link>
      </div>
      <div className="mt-3 flex items-center gap-1 text-sm">
        <strong className="mr-auto">
          {selected.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </strong>
        <button
          className="grid size-9 place-items-center rounded-lg border hover:bg-muted"
          aria-label="Previous week"
          onClick={() => setSelected(shift(selected, -7))}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="grid size-9 place-items-center rounded-lg border hover:bg-muted"
          aria-label="Next week"
          onClick={() => setSelected(shift(selected, 7))}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-0.5 border-b pb-3">
        {days.map((day) => {
          const chosen = day.toDateString() === selected.toDateString();
          const hasClass = onDay(day).length > 0;
          return (
            <button
              key={day.toDateString()}
              aria-label={longDate(day) + (hasClass ? ', classes scheduled' : '')}
              aria-pressed={chosen}
              onClick={() => setSelected(day)}
              className="text-xs font-semibold"
            >
              <span className="block text-[11px] text-muted-foreground">
                {day.toLocaleDateString('en-US', { weekday: 'narrow' })}
              </span>
              <span
                className={
                  'relative mt-1 grid h-10 place-items-center rounded-lg ' +
                  (chosen ? 'bg-[#087f83] text-white' : 'hover:bg-muted')
                }
              >
                {day.getDate()}
                {hasClass && (
                  <span className="absolute bottom-1 size-1 rounded-full bg-[#ff8875]" />
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs font-semibold text-muted-foreground">
        <span aria-live="polite">{longDate(selected)}</span>
        <button className="p-1 text-[var(--dashboard-link)]" onClick={() => setSelected(today)}>
          Today
        </button>
      </div>
      {classes.map((session) => (
        <Link
          key={session.id}
          to={classUrl?.(session) ?? scheduleUrl}
          className="mt-2 block rounded-lg border-l-[3px] border-[#087F83] bg-[#e7f4f3] p-3 text-sm text-[#15383e] hover:bg-[#d6edec] dark:bg-muted dark:text-foreground dark:hover:bg-teal-900"
        >
          <strong>{session.subjectName || 'Class'}</strong>
          <span className="mt-1 block text-xs">
            {formatSessionWindow(session.scheduledStart, session.scheduledEnd)}
          </span>
        </Link>
      ))}
      {!classes.length && (
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          <CalendarDays size={18} />
          {total > sessions.length
            ? 'No classes shown for this day. Check the full schedule.'
            : 'No upcoming classes for this day'}
        </div>
      )}
      {total > sessions.length && (
        <p className="mt-2 text-xs text-muted-foreground">
          Showing {sessions.length} of {total} upcoming classes.
        </p>
      )}
    </section>
  );
}
