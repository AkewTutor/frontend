import { Link, generatePath } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Link2,
  ShieldAlert,
  Video,
  Wallet,
} from 'lucide-react';
import { ROUTES } from '@/constants';
import { useUpcomingSessions, type SessionListItem } from '@/hooks/useSessions';
import { usePendingAttendance } from '@/hooks/useAttendance';
import { useMyTutorProfile } from '@/hooks/useTutorProfile';
import { useMyAvailability } from '@/hooks/useAvailability';
import { useMyEarnings } from '@/hooks/useEarnings';
import { formatLabel, formatSessionWindow } from '@/utils/sessionTime';
import { formatMoney } from '@/lib/money';
import { WEEKDAYS, slotToEat, formatEthiopianTime } from '@/lib/ethiopianTime';
import LessonArt from '@/components/student/LessonArt';
import WeekSchedule from '@/components/student/WeekSchedule';
import LearningMetrics from '@/components/common/LearningMetrics';

function classUrl({ id }: { id: string }) {
  return generatePath(ROUTES.TUTOR_CONDUCT_CLASS, { sessionId: id });
}

function Retry({ label, retry }: { label: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-sm">
      Could not load {label}.
      <button
        className="min-h-10 font-semibold text-[var(--dashboard-link)] underline"
        onClick={() => retry()}
      >
        Try again
      </button>
    </div>
  );
}

function TeachingCard({ session, rejected }: { session?: SessionListItem; rejected: boolean }) {
  const label = session ? 'Next class' : rejected ? 'Verification' : 'Teaching schedule';
  const title = session
    ? session.subjectName || 'Upcoming class'
    : rejected
      ? 'Review your tutor profile'
      : 'No upcoming classes';
  const detail = session
    ? [
        formatLabel(session.format, session.memberCount),
        formatSessionWindow(session.scheduledStart, session.scheduledEnd),
      ]
        .filter(Boolean)
        .join(' \u00b7 ')
    : rejected
      ? 'Check the feedback on your profile before resubmitting it for review.'
      : 'Your confirmed lessons will appear here. Review the hours you offer for tutoring.';
  return (
    <section className="lesson-feature overflow-hidden rounded-2xl text-white">
      <LessonArt variant="tutor" />
      <div className="lesson-copy px-5 py-6 sm:px-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[.12em] uppercase">
          {session ? (
            <Video size={15} />
          ) : rejected ? (
            <ShieldAlert size={15} />
          ) : (
            <CalendarDays size={15} />
          )}
          {label}
        </span>
        <h2 className="mt-3 text-2xl leading-tight font-extrabold [overflow-wrap:anywhere] sm:text-[1.75rem]">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/90">{detail}</p>
        {session && (
          <p className="mt-2 flex items-center gap-2 text-xs font-medium text-teal-100">
            <Link2 size={15} />
            {session.jitsiLinkUrl ? 'Class link shared' : 'Class link not shared yet'}
          </p>
        )}
        <Link
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#ff8875] px-4 text-sm font-bold text-[#003b46] hover:bg-[#ffa393] focus-visible:outline-white"
          to={
            session
              ? classUrl(session)
              : rejected
                ? ROUTES.TUTOR_PROFILE
                : ROUTES.TUTOR_AVAILABILITY
          }
        >
          {session ? 'Open class' : rejected ? 'Review profile' : 'Set availability'}
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

function TutorEarnings() {
  const earnings = useMyEarnings();
  const payout = earnings.data?.upcomingPayout;
  return (
    <section className="overview-panel">
      <div className="panel-heading">
        <h2>Earnings</h2>
        <Link to={ROUTES.TUTOR_EARNINGS}>
          Details <ArrowRight size={15} />
        </Link>
      </div>
      <div className="mt-3">
        {earnings.isLoading ? (
          <p role="status">Loading earnings...</p>
        ) : earnings.isError ? (
          <Retry label="earnings" retry={earnings.refetch} />
        ) : payout ? (
          <>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet size={17} className="text-[var(--dashboard-link)]" />
              Estimated payout
            </div>
            <strong className="mt-1 block text-2xl tracking-tight">
              {formatMoney(payout.estimatedTotal)}
            </strong>
            <p className="mt-1 text-xs text-muted-foreground">
              Expected{' '}
              {new Date(payout.expectedDate).toLocaleDateString('en-GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No payout estimate available.</p>
        )}
      </div>
    </section>
  );
}

function Availability() {
  const availability = useMyAvailability();
  const slots = availability.data?.slots ?? [];
  return (
    <section className="overview-panel">
      <div className="panel-heading">
        <h2>Availability</h2>
        <Link to={ROUTES.TUTOR_AVAILABILITY}>
          Manage <ArrowRight size={15} />
        </Link>
      </div>
      <div className="mt-3 text-sm">
        {availability.isLoading ? (
          <p role="status">Loading availability...</p>
        ) : availability.isError ? (
          <Retry label="availability" retry={availability.refetch} />
        ) : slots.length ? (
          <>
            <p className="mb-2 text-xs text-muted-foreground">Saved hours in East Africa Time</p>
            <ul className="divide-y">
              {slots.slice(0, 3).map((slot) => (
                <li
                  className="flex flex-wrap items-center justify-between gap-1 py-3 text-xs"
                  key={slot.id}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <Clock3 size={15} className="text-[var(--dashboard-link)]" />
                    {slot.isRecurring
                      ? 'Every ' + WEEKDAYS[slotToEat(slot).day]
                      : new Date(slot.startTime).toLocaleDateString('en-GB', {
                          timeZone: 'Africa/Addis_Ababa',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                  </span>
                  <span>
                    {formatEthiopianTime(slot.startTime)} &ndash;{' '}
                    {formatEthiopianTime(slot.endTime)}
                  </span>
                </li>
              ))}
            </ul>
            {slots.length > 3 && (
              <Link
                className="font-semibold text-[var(--dashboard-link)]"
                to={ROUTES.TUTOR_AVAILABILITY}
              >
                View all {slots.length} slots
              </Link>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">No hours saved yet.</p>
        )}
      </div>
    </section>
  );
}

function ClassList({ sessions }: { sessions: SessionListItem[] }) {
  return (
    <section className="overview-panel">
      <div className="panel-heading">
        <h2>Upcoming classes</h2>
        <Link to={ROUTES.TUTOR_CLASSES}>
          View all <ArrowRight size={15} />
        </Link>
      </div>
      <ul className="divide-y">
        {sessions.slice(0, 3).map((session) => (
          <li
            className="flex flex-wrap items-center justify-between gap-2 py-4 last:pb-0"
            key={session.id}
          >
            <div className="min-w-0">
              <h3 className="font-bold">{session.subjectName || 'Class'}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatSessionWindow(session.scheduledStart, session.scheduledEnd)}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
                {session.format && <span>{formatLabel(session.format, session.memberCount)}</span>}
                {session.isMakeup && <span>Make-up class</span>}
                {session.pendingReschedule && (
                  <span className="text-orange-700 dark:text-orange-300">Reschedule pending</span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
              <Link
                to={generatePath(ROUTES.TUTOR_ASSESSMENTS, { cohortId: session.cohortId })}
                className="inline-flex min-h-11 items-center text-[var(--dashboard-link)] hover:underline"
              >
                Assessments
              </Link>
              <Link
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 hover:bg-muted"
                to={classUrl(session)}
              >
                {session.jitsiLinkUrl ? 'Open class' : 'Manage link'}
                <ArrowRight size={15} />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function TutorDashboard() {
  const profile = useMyTutorProfile();
  const schedule = useUpcomingSessions({ upcoming: true, limit: 100 });
  const completed = useUpcomingSessions({ status: 'COMPLETED', limit: 1 });
  const attendance = usePendingAttendance();
  const upcoming = schedule.isError ? [] : (schedule.data?.sessions ?? []);
  const pending = attendance.isError ? [] : (attendance.data?.sessions ?? []);
  const status = profile.isError ? undefined : profile.data?.verificationStatus;
  const verified = status === 'VERIFIED';
  const metrics = [
    {
      label: 'Upcoming',
      value: schedule.isError ? null : schedule.data?.total,
      detail: schedule.isError ? 'Unavailable' : 'Scheduled classes',
      icon: CalendarDays,
      color: 'bg-[#e7f4f3] text-[#087F83] dark:text-teal-300',
    },
    {
      label: 'Completed',
      value: completed.isError ? null : completed.data?.total,
      detail: completed.isError ? 'Unavailable' : 'Classes taught',
      icon: CheckCircle2,
      color: 'bg-[#efeafa] text-[#7153be] dark:text-violet-300',
    },
    {
      label: 'Attendance',
      value: attendance.isError ? null : attendance.data?.sessions.length,
      detail: attendance.isError ? 'Unavailable' : 'Reports due',
      icon: ClipboardCheck,
      color: 'bg-[#fff0eb] text-[#b5462e] dark:text-[#ff987f]',
    },
  ];
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Teaching overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        {profile.isError ? (
          <Retry label="verification" retry={profile.refetch} />
        ) : (
          status && (
            <Link
              to={ROUTES.TUTOR_PROFILE}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-semibold hover:border-[#087f83]"
            >
              {verified ? (
                <BadgeCheck size={18} className="text-[var(--dashboard-link)]" />
              ) : (
                <ShieldAlert size={18} className="text-orange-600 dark:text-orange-300" />
              )}
              {verified
                ? 'Verified tutor'
                : status === 'PENDING'
                  ? 'Verification pending'
                  : status === 'REJECTED'
                    ? 'Verification rejected'
                    : 'Tutor profile'}
              <ArrowRight size={15} />
            </Link>
          )
        )}
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,30%)]">
        <div className="contents lg:block lg:space-y-5">
          {schedule.isLoading ? (
            <div
              className="grid h-52 place-items-center rounded-2xl bg-card motion-safe:animate-pulse"
              role="status"
            >
              Loading classes...
            </div>
          ) : schedule.isError ? (
            <section className="overview-panel">
              <Retry label="classes" retry={schedule.refetch} />
            </section>
          ) : (
            <TeachingCard session={upcoming[0]} rejected={status === 'REJECTED'} />
          )}
          <LearningMetrics metrics={metrics} />
          {(attendance.isError || pending.length > 0) && (
            <section className="overview-panel">
              <div className="panel-heading">
                <h2>Attendance to review</h2>
              </div>
              {attendance.isError ? (
                <Retry label="attendance" retry={attendance.refetch} />
              ) : (
                pending.map((row) => (
                  <Link
                    key={row.id}
                    className="mt-3 flex items-center gap-3 rounded-xl bg-muted p-3 text-sm hover:underline"
                    to={classUrl(row)}
                  >
                    <ClipboardCheck
                      size={20}
                      className="shrink-0 text-orange-600 dark:text-orange-300"
                    />
                    <span className="min-w-0">
                      <strong>{row.subjectName || 'Class'}</strong>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {formatSessionWindow(row.scheduledStart, row.scheduledEnd)}
                      </span>
                    </span>
                    <ArrowRight size={16} className="ml-auto shrink-0" />
                  </Link>
                ))
              )}
            </section>
          )}
          {upcoming.length > 0 && <ClassList sessions={upcoming} />}
          {completed.isError && <Retry label="completed classes" retry={completed.refetch} />}
        </div>
        <div className="contents lg:block lg:space-y-5">
          {schedule.data && !schedule.isError && (
            <WeekSchedule
              sessions={upcoming}
              total={schedule.data.total}
              scheduleUrl={ROUTES.TUTOR_CLASSES}
              classUrl={classUrl}
            />
          )}
          <TutorEarnings />
          <Availability />
        </div>
      </div>
    </div>
  );
}
