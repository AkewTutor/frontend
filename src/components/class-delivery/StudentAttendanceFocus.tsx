import { useMyAttendance } from '@/hooks/useAttendance';
import AttendanceOutcome from './AttendanceOutcome';

/** Opened from a notification link (?attendance=<sessionId>) so a student or parent can dispute. */
export default function StudentAttendanceFocus({ sessionId }: { sessionId: string }) {
  const { data } = useMyAttendance(sessionId);
  if (!data) return null;
  return (
    <div className="p-4 pb-0">
      <h2 className="mb-2 text-m font-semibold">Class outcome</h2>
      <AttendanceOutcome info={data} />
    </div>
  );
}
