import { Fragment, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useUpcomingSessions } from '@/hooks/useSessions';
import SessionCard from '@/components/class-delivery/SessionCard';
import AttendancePrompts from '@/components/class-delivery/AttendancePrompts';
import StudentAttendanceFocus from '@/components/class-delivery/StudentAttendanceFocus';
import EmptyState from '@/components/common/EmptyState';
import { ROUTES } from '@/constants';
import { useAuthStore } from '@/store/auth.store';
import { dayHeading } from '@/utils/sessionTime';

function UpcomingList({ studentId }: { studentId?: string }) {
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
              <SessionCard session={session} isNext={index === 0} />
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

export default function UpcomingClassesPage() {
  const [params] = useSearchParams();
  const studentId = params.get('studentId') ?? undefined;
  const attendanceId = params.get('attendance') ?? undefined;
  const user = useAuthStore((s) => s.user);

  if (user?.role === 'PARENT' && !studentId) {
    return (
      <>
        {attendanceId && <StudentAttendanceFocus sessionId={attendanceId} />}
        <EmptyState message="Please select a student" />
      </>
    );
  }

  return (
    <>
      {attendanceId && <StudentAttendanceFocus sessionId={attendanceId} />}
      <AttendancePrompts studentId={studentId} />
      <UpcomingList studentId={studentId} />
    </>
  );
}
