import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AttendanceOutcome from '@/components/class-delivery/AttendanceOutcome';
import { ROUTES } from '@/constants';
import { apiMessage, useMyAttendance } from '@/hooks/useAttendance';
import { useAuthStore } from '@/store/auth.store';
import { formatSessionWindow } from '@/utils/sessionTime';

export default function StudentClassOutcomePage() {
  const [now] = useState(() => Date.now());
  const { sessionId } = useParams();
  const { data, isPending, error } = useMyAttendance(sessionId);
  const isParent = useAuthStore((s) => s.user?.role === 'PARENT');
  const upcomingParams = new URLSearchParams();
  if (isParent && data?.studentId) upcomingParams.set('studentId', data.studentId);
  if (data?.makeup) upcomingParams.set('class', data.makeup.id);
  const upcomingQuery = upcomingParams.toString();
  const original = data?.originalClass;

  return (
    <div className="mx-auto max-w-xl space-y-6 p-4 sm:p-6">
      <Link to={ROUTES.NOTIFICATIONS} className="text-sm underline underline-offset-4">
        Back to notifications
      </Link>
      <h1 className="text-2xl font-semibold">Class outcome</h1>
      {isPending && <p role="status">Loading class outcome…</p>}
      {error && <p role="alert">{apiMessage(error, 'Could not load this class outcome.')}</p>}
      {original && (
        <section className="space-y-1 rounded-md border p-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Original class</h2>
          <p className="text-lg font-semibold">
            {original.subjectName}
            {original.tutorName && ` with ${original.tutorName}`}
          </p>
          <p>{formatSessionWindow(original.scheduledStart, original.scheduledEnd)}</p>
        </section>
      )}
      {data &&
        (data.state === 'OPEN' ? (
          <p>This class has no attendance outcome yet.</p>
        ) : (
          <AttendanceOutcome key={data.sessionId} info={data} />
        ))}
      {data?.makeup && (
        <section className="space-y-2 rounded-md border p-4">
          <h2 className="font-semibold">Make-up class</h2>
          <p>{formatSessionWindow(data.makeup.scheduledStart, data.makeup.scheduledEnd)}</p>
          {Date.parse(data.makeup.scheduledStart) > now && (
            <Link
              to={`${ROUTES.STUDENT_UPCOMING_CLASSES}?${upcomingQuery}`}
              className="inline-block text-sm underline underline-offset-4"
            >
              View make-up in Upcoming Classes
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
