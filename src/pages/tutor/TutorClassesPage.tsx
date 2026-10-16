import { useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { useUpcomingSessions, type SessionListItem } from '@/hooks/useSessions';
import { daysUntilLabel, formatLabel, formatSessionWindow } from '@/utils/sessionTime';

const OPEN = ['SCHEDULED', 'RESCHEDULED', 'PAYMENT_PAUSE_RESCHEDULED'];

function ClassRow({ session, ended }: { session: SessionListItem; ended: boolean }) {
  const chip = formatLabel(session.format, session.memberCount);
  const hasLink = Boolean(session.jitsiLinkUrl);
  return (
    <div className="flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold">{session.subjectName ?? 'Class'}</h3>
        <p className="text-m">
          {formatSessionWindow(session.scheduledStart, session.scheduledEnd)}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-s text-muted-foreground">
          {chip && <span className="rounded-pill bg-ink/5 px-3 py-1">{chip}</span>}
          <span>
            {ended ? 'Ended, not marked complete' : daysUntilLabel(session.scheduledStart)}
          </span>
          <span>{hasLink ? 'Link shared' : 'No link yet'}</span>
          {session.status !== 'SCHEDULED' && <StatusBadge status={session.status} />}
          {session.pendingReschedule && (
            <StatusBadge status="RESCHEDULE_PENDING" severity="warning" />
          )}
        </div>
      </div>
      <Button asChild size="sm">
        <Link to={ROUTES.TUTOR_CONDUCT_CLASS.replace(':sessionId', session.id)}>
          {ended ? 'Open to mark complete' : 'Open class'}
        </Link>
      </Button>
    </div>
  );
}

export default function TutorClassesPage() {
  const { data, isLoading, isError } = useUpcomingSessions({ limit: 100 });
  const [now] = useState(() => Date.now());

  if (isLoading) {
    return (
      <div data-testid="loading" className="p-4">
        Loading...
      </div>
    );
  }
  if (isError) return <EmptyState message="We could not load your classes. Please try again." />;

  const open = (data?.sessions ?? []).filter((s) => OPEN.includes(s.status));
  const needsCompletion = open.filter((s) => new Date(s.scheduledEnd).getTime() < now);
  const upcoming = open.filter((s) => new Date(s.scheduledEnd).getTime() >= now);

  if (!needsCompletion.length && !upcoming.length) {
    return (
      <EmptyState message="No classes yet. They appear once a student's payment goes through." />
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <h1 className="text-2xl font-bold">My Classes</h1>
      {needsCompletion.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-m font-semibold text-muted-foreground">Needs your attention</h2>
          {needsCompletion.map((s) => (
            <ClassRow key={s.id} session={s} ended />
          ))}
        </section>
      )}
      {upcoming.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-m font-semibold text-muted-foreground">Upcoming</h2>
          {upcoming.map((s) => (
            <ClassRow key={s.id} session={s} ended={false} />
          ))}
        </section>
      )}
    </div>
  );
}
