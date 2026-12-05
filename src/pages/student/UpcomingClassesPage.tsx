import { Fragment, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useUpcomingSessions } from '@/hooks/useSessions';
import SessionCard from '@/components/class-delivery/SessionCard';
import PaymentDueBanner from '@/components/payments/PaymentDueBanner';
import AttendancePrompts from '@/components/class-delivery/AttendancePrompts';
import EmptyState from '@/components/common/EmptyState';
import StudentScope from '@/components/gamification/StudentScope';
import { ROUTES } from '@/constants';
import { useAuthStore } from '@/store/auth.store';
import { dayHeading } from '@/utils/sessionTime';

function UpcomingList({ studentId, classId }: { studentId?: string; classId?: string }) {
  const { data, isLoading, isError, error } = useUpcomingSessions({
    studentId,
    upcoming: true,
    limit: 50,
  });
  const [now] = useState(() => Date.now());

  if (isLoading) {
    return (
      <div data-testid="loading" className="p-4">
        Loading...
      </div>
    );
  }

  if (isError) {
    const message =
      (error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message ??
      'We could not load your classes. Please try again.';
    return <EmptyState message={message} />;
  }

  if (!data?.sessions.length) {
    return (
      <div>
        <EmptyState message="No classes scheduled yet" />
        <p className="pb-4 text-center text-s text-muted-foreground">
          Classes appear here once your tutor match is paid for.{' '}
          <Link to={ROUTES.PAYMENTS} className="text-primary hover:underline">
            Go to payments
          </Link>
          {' · '}
          <Link to={ROUTES.STUDENT_FIND_TUTOR} className="text-primary hover:underline">
            Find a tutor
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="mb-2 text-2xl font-bold">Upcoming Classes</h1>
      <div className="flex flex-col gap-4">
        {data.sessions.map((session, index) => {
          const heading = dayHeading(session.scheduledStart, now);
          const showHeading =
            index === 0 || heading !== dayHeading(data.sessions[index - 1].scheduledStart, now);
          return (
            <Fragment key={session.id}>
              {showHeading && (
                <h2 className="mt-2 text-m font-semibold text-muted-foreground">{heading}</h2>
              )}
              <div
                ref={session.id === classId ? (node) => node?.scrollIntoView() : undefined}
                className={
                  session.id === classId ? 'scroll-mt-24 rounded-md ring-2 ring-primary' : undefined
                }
              >
                <SessionCard session={session} isNext={index === 0} />
              </div>
            </Fragment>
          );
        })}
      </div>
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
      <div className="p-4">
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
    <>
      <PaymentDueBanner studentId={studentId} />
      <AttendancePrompts studentId={studentId} />
      <UpcomingList studentId={studentId} classId={params.get('class') ?? undefined} />
    </>
  );
}
