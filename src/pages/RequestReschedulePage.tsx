import { useParams } from 'react-router-dom';
import { useSession } from '@/hooks/useSessions';
import EmptyState from '@/components/common/EmptyState';
import RescheduleForm from '@/components/class-delivery/RescheduleForm';
import { formatSessionWindow } from '@/utils/sessionTime';

export default function RequestReschedulePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { data: session, isLoading, error } = useSession(sessionId || '');

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error || !session) {
    return <EmptyState message="Session not found or error occurred." />;
  }

  if (session.status === 'COMPLETED' || session.status === 'MISSED') {
    return <EmptyState message={`Session is already ${session.status}.`} />;
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Reschedule class</h1>
        <p className="mt-1 text-m text-muted-foreground">
          Current time: {formatSessionWindow(session.scheduledStart, session.scheduledEnd)}
        </p>
      </div>
      <RescheduleForm session={{ id: session.id, scheduledStart: session.scheduledStart }} />
    </div>
  );
}
