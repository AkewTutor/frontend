import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import api from '@/lib/axios';
import CountdownTimer from '@/components/common/CountdownTimer';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import type { CohortFormat, ScheduledSession } from '@/types';
import {
  daysUntilLabel,
  formatLabel,
  formatSessionWindow,
  isGroupFormat,
} from '@/utils/sessionTime';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** A full ScheduledSession fits; the list endpoint adds subject, tutor, format and head count. */
export interface SessionCardData extends Pick<
  ScheduledSession,
  'id' | 'scheduledStart' | 'scheduledEnd' | 'status'
> {
  cohortId?: string;
  jitsiLinkUrl?: string | null;
  recordingStatus?: ScheduledSession['recordingStatus'];
  isMakeup?: boolean;
  subjectName?: string | null;
  tutorName?: string | null;
  format?: CohortFormat | null;
  memberCount?: number | null;
  pendingReschedule?: { id: string; requestedNewStart: string } | null;
}

interface Props {
  session: SessionCardData;
  /** Highlights the soonest class on the page. */
  isNext?: boolean;
  overview?: boolean;
}

export default function SessionCard({ session, overview = false, isNext = false }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [joining, setJoining] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const start = new Date(session.scheduledStart).getTime();
  const end = new Date(session.scheduledEnd).getTime();
  const untilStart = start - now;
  const hasEnded = Number.isFinite(end) && now >= end;
  const inProgress = now >= start && !hasEnded;
  const startingSoon = untilStart > 0 && untilStart < 30 * MINUTE;
  const within24h = untilStart > 0 && untilStart < 24 * HOUR;

  const isGroup = isGroupFormat(session.format);
  const closed = ['COMPLETED', 'MISSED', 'CANCELLED'].includes(session.status) || hasEnded;
  const canReschedule =
    !closed && !isGroup && untilStart >= 12 * HOUR && !session.pendingReschedule;
  const chip = formatLabel(session.format, session.memberCount);
  const hasLink = Boolean(session.jitsiLinkUrl);
  const helperId = `join-help-${session.id}`;

  // Log the Join click (attendance evidence), then open the link. The blank tab is opened
  // synchronously so the browser does not treat the delayed open as a blocked popup.
  const handleJoin = async () => {
    const popup = window.open('', '_blank');
    setJoining(true);
    try {
      const res = await api.post<{ jitsiLinkUrl: string }>(`/sessions/${session.id}/join`);
      if (popup) popup.location.href = res.data.jitsiLinkUrl;
      else window.open(res.data.jitsiLinkUrl, '_blank');
    } catch (error) {
      popup?.close();
      toast.error(
        (error as AxiosError<{ message?: string }>)?.response?.data?.message ??
          'Could not join the class. Please try again.'
      );
    } finally {
      setJoining(false);
    }
  };

  return (
    <div
      className={
        overview
          ? 'flex flex-col gap-3 rounded-m border border-border bg-card p-5'
          : `flex flex-col gap-3 rounded-md border p-4 ${isNext ? 'border-primary border-2' : ''}`
      }
    >
      {isNext && (
        <p
          className={
            overview
              ? 'w-fit rounded-full bg-[#e6f5f3] px-3 py-1 text-xs font-bold text-[#00676b] dark:bg-teal-400/10 dark:text-teal-300'
              : 'text-s font-semibold tracking-wide text-primary uppercase'
          }
        >
          Next class
        </p>
      )}

      <div
        className={
          overview
            ? 'flex flex-wrap items-start justify-between gap-3 [overflow-wrap:anywhere]'
            : 'flex items-start justify-between gap-3'
        }
      >
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold">
            {session.subjectName ?? 'Class'}
            <span className="font-normal text-muted-foreground">
              {' '}
              with {session.tutorName ?? 'your tutor'}
            </span>
          </h3>
          <p className="text-m">
            {formatSessionWindow(session.scheduledStart, session.scheduledEnd)}
          </p>
          {chip && <span className="w-fit rounded-pill bg-ink/5 px-3 py-1 text-s">{chip}</span>}
        </div>
        <div className="flex flex-col items-end gap-2 empty:hidden">
          {session.isMakeup && (
            <span className="rounded-pill bg-ink/5 px-3 py-1 text-s">Make-up class</span>
          )}
          {inProgress ? (
            <StatusBadge status="IN_PROGRESS" severity="success" />
          ) : startingSoon ? (
            <StatusBadge status="STARTING_SOON" severity="warning" />
          ) : null}
          {session.status !== 'SCHEDULED' && <StatusBadge status={session.status} />}
        </div>
      </div>

      {!closed && !inProgress && (
        <p className="text-s text-muted-foreground">
          {within24h ? (
            <>
              Starts in{' '}
              <CountdownTimer targetIso={session.scheduledStart} className="font-medium" />
            </>
          ) : (
            daysUntilLabel(session.scheduledStart, now)
          )}
        </p>
      )}
      {hasEnded && session.status === 'SCHEDULED' && (
        <p className="text-s text-muted-foreground">This class has ended.</p>
      )}

      {session.status === 'COMPLETED' && session.recordingStatus && (
        <div className="w-fit">
          <StatusBadge status={session.recordingStatus} />
        </div>
      )}

      {session.pendingReschedule && <StatusBadge status="RESCHEDULE_PENDING" severity="warning" />}

      {session.pendingReschedule && (
        <p className="text-s text-muted-foreground">
          Reschedule pending admin approval. Requested:{' '}
          {new Date(session.pendingReschedule.requestedNewStart).toLocaleString()}. Your class stays
          at this time until an admin decides.
        </p>
      )}

      <div className="mt-1 flex flex-wrap items-center gap-4">
        <Button
          size="sm"
          disabled={!hasLink || joining}
          aria-describedby={!hasLink && !closed ? helperId : undefined}
          className="disabled:border-transparent disabled:bg-ink/10 disabled:text-ink/60 disabled:opacity-100"
          onClick={handleJoin}
        >
          Join
        </Button>
        {canReschedule && (
          <Link
            to={ROUTES.RESCHEDULE.replace(':sessionId', session.id)}
            className="text-sm text-primary hover:underline"
          >
            Request reschedule
          </Link>
        )}
      </div>

      {!hasLink && !closed && (
        <p id={helperId} className="text-s text-muted-foreground">
          Your tutor will share the class link before it starts.
        </p>
      )}
      {isGroup && !closed && (
        <p className="text-s text-muted-foreground">
          Rescheduling a group class isn&apos;t available yet.
        </p>
      )}
    </div>
  );
}
