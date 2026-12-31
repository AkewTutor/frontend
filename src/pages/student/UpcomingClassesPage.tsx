import CardArtMotion from '@/components/common/CardArtMotion';
import { studentPath } from '@/lib/studentPath';
import { Fragment, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faBookOpen, faClipboardCheck } from '@fortawesome/free-solid-svg-icons';
import { useUpcomingSessions } from '@/hooks/useSessions';
import SessionCard from '@/components/class-delivery/SessionCard';
import PaymentDueBanner from '@/components/payments/PaymentDueBanner';
import AttendancePrompts from '@/components/class-delivery/AttendancePrompts';
import EmptyState from '@/components/common/EmptyState';
import StudentScope from '@/components/gamification/StudentScope';
import { ROUTES } from '@/constants';
import { useAuthStore } from '@/store/auth.store';
import { dayHeading } from '@/utils/sessionTime';

interface LearningSession {
  id: string;
  subjectName?: string | null;
  scheduledStart: string;
}

function LearningWelcome({
  nextSession,
  studentId,
}: {
  nextSession?: LearningSession;
  studentId?: string;
}) {
  return (
    <section className="relative overflow-hidden rounded-m [container-type:inline-size] bg-[#003B46] px-5 py-6 text-white shadow-card sm:px-8 sm:py-8">
      <CardArtMotion top>
        <div aria-hidden="true" className="learning-orbits pointer-events-none absolute inset-0">
          <div className="card-orbit absolute -top-16 -right-10 size-48 rounded-full border border-white/10 sm:size-64">
            <span className="absolute top-1/2 left-0 size-2 -translate-x-1/2 rounded-full bg-[#92e6db]/60" />
          </div>
          <div className="card-orbit-reverse absolute -top-8 -right-2 size-36 rounded-full border border-white/10 sm:size-48">
            <span className="absolute bottom-0 left-1/2 size-1.5 translate-y-1/2 rounded-full bg-[#ff9b8b]/80" />
          </div>
        </div>
      </CardArtMotion>
      <div className="relative max-w-2xl pr-6 sm:pr-0">
        <p className="text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">
          My learning
        </p>
        <h1 className="mt-2 max-w-xl text-2xl leading-tight font-bold sm:text-3xl">
          Keep your learning moving.
        </h1>
        {nextSession ? (
          <p className="mt-2 text-sm text-white/80">
            {nextSession.subjectName ? `${nextSession.subjectName} · ` : ''}
            Next class{' '}
            {new Date(nextSession.scheduledStart).toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        ) : (
          <p className="mt-2 max-w-lg text-sm text-white/80">
            Your confirmed classes and learning materials will be together here.
          </p>
        )}
        {nextSession && (
          <Link
            to={`${studentPath(ROUTES.STUDENT_UPCOMING_CLASSES, studentId)}#class-${encodeURIComponent(nextSession.id)}`}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-pill bg-[#FF8875] px-5 text-sm font-semibold text-[#003B46] transition hover:bg-[#ff9b8b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            View next class <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}

function LearningLinks({ studentId }: { studentId?: string }) {
  const links = [
    {
      label: 'Learning library',
      detail: 'Class materials and recordings',
      to: ROUTES.LIBRARY,
      icon: faBookOpen,
    },
    {
      label: 'Assessments & progress',
      detail: 'Review feedback and learning history',
      to: studentId
        ? studentPath(ROUTES.PARENT_ASSESSMENT_HISTORY, studentId)
        : ROUTES.STUDENT_PROGRESS,
      icon: faClipboardCheck,
    },
  ];

  return (
    <section aria-labelledby="learning-links-heading" className="space-y-3">
      <div>
        <p className="text-s font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Keep going
        </p>
        <h2 id="learning-links-heading" className="mt-1 text-xl font-bold sm:text-2xl">
          Your learning tools
        </h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {links.map(({ label, detail, to, icon }) => (
          <Link
            key={label}
            to={to}
            className="group flex min-h-24 items-center gap-4 rounded-m border border-border bg-card p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#087F83]/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#E7F3F2] text-[#087F83]">
              <FontAwesomeIcon icon={icon} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span>
            </span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="text-xs text-muted-foreground transition group-hover:translate-x-1 group-hover:text-[#087F83]"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

function UpcomingList({ studentId, classId }: { studentId?: string; classId?: string }) {
  const { data, isLoading, isError, error } = useUpcomingSessions({
    studentId,
    upcoming: true,
    limit: 50,
  });
  const linkedStudentId =
    useAuthStore((state) => state.user?.role) === 'PARENT' ? studentId : undefined;
  const [now] = useState(() => Date.now());

  if (isLoading) {
    return (
      <div data-testid="loading" className="space-y-4" aria-label="Loading your learning">
        <div className="h-36 animate-pulse rounded-m bg-muted" />
        <div className="h-28 animate-pulse rounded-m bg-muted" />
      </div>
    );
  }

  if (isError) {
    const message =
      (error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message ??
      'We could not load your classes. Please try again.';
    return (
      <section className="rounded-m border border-border bg-card p-6 sm:p-8" role="alert">
        <p className="text-s font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          My learning
        </p>
        <h1 className="mt-2 text-heading font-bold">
          Your classes aren&apos;t available right now
        </h1>
        <p className="mt-2 max-w-xl text-m text-muted-foreground">{message}</p>
      </section>
    );
  }

  if (!data?.sessions.length) {
    return (
      <div className="space-y-6">
        <LearningWelcome studentId={linkedStudentId} />
        <section className="rounded-m border border-border bg-card px-5 py-8 text-center sm:px-8">
          <EmptyState message="No classes scheduled yet" />
          <p className="mx-auto mt-1 max-w-lg text-s text-muted-foreground">
            Your schedule will appear here when a class is confirmed and ready.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              to={ROUTES.STUDENT_FIND_TUTOR}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-[#087F83] px-5 text-sm font-semibold text-white transition hover:bg-[#06696D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
            >
              Find a tutor <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </Link>
            <Link
              to={studentPath(ROUTES.PAYMENTS, linkedStudentId)}
              className="inline-flex min-h-11 items-center rounded-pill border border-border px-5 text-sm font-semibold transition hover:bg-muted"
            >
              View payments
            </Link>
          </div>
        </section>
        <LearningLinks studentId={linkedStudentId} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <LearningWelcome studentId={linkedStudentId} nextSession={data.sessions[0]} />
      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-s font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Your schedule
            </p>
            <h2 id="upcoming-heading" className="mt-1 text-xl font-bold sm:text-2xl">
              Upcoming classes
            </h2>
          </div>
          <span className="rounded-pill bg-[#E7F3F2] px-3 py-1 text-xs font-semibold text-[#003B46]">
            {data.sessions.length} {data.sessions.length === 1 ? 'class' : 'classes'}
          </span>
        </div>
        <div className="flex flex-col gap-3">
          {data.sessions.map((session, index) => {
            const heading = dayHeading(session.scheduledStart, now);
            const showHeading =
              index === 0 || heading !== dayHeading(data.sessions[index - 1].scheduledStart, now);
            return (
              <Fragment key={session.id}>
                {showHeading && (
                  <h3 className="mt-2 text-sm font-semibold text-muted-foreground">{heading}</h3>
                )}
                <div
                  id={`class-${session.id}`}
                  ref={session.id === classId ? (node) => node?.scrollIntoView() : undefined}
                  className={
                    session.id === classId
                      ? 'scroll-mt-24 rounded-md ring-2 ring-primary'
                      : undefined
                  }
                >
                  <SessionCard session={session} isNext={index === 0} />
                </div>
              </Fragment>
            );
          })}
        </div>
      </section>
      <LearningLinks studentId={linkedStudentId} />
    </div>
  );
}

export default function UpcomingClassesPage() {
  const [params, setParams] = useSearchParams();
  const studentId = params.get('studentId') ?? undefined;
  const attendanceId = params.get('attendance') ?? undefined;
  const user = useAuthStore((s) => s.user);

  if (attendanceId) {
    return (
      <Navigate
        replace
        to={ROUTES.STUDENT_CLASS_OUTCOME.replace(':sessionId', encodeURIComponent(attendanceId))}
      />
    );
  }

  if (user?.role === 'PARENT') {
    return (
      <div className="space-y-4">
        <StudentScope studentId={studentId} onStudentChange={(id) => setParams({ studentId: id })}>
          {(id) =>
            id && id !== studentId ? (
              <Navigate
                replace
                to={`${ROUTES.STUDENT_UPCOMING_CLASSES}?${new URLSearchParams({ studentId: id })}`}
              />
            ) : (
              <>
                <PaymentDueBanner studentId={id} />
                <AttendancePrompts studentId={id} />
                <UpcomingList studentId={id} classId={params.get('class') ?? undefined} />
              </>
            )
          }
        </StudentScope>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PaymentDueBanner studentId={studentId} />
      <AttendancePrompts studentId={studentId} />
      <UpcomingList studentId={studentId} classId={params.get('class') ?? undefined} />
    </div>
  );
}
