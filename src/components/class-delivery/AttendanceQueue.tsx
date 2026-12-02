import { useState } from 'react';
import { toast } from 'sonner';
import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  apiMessage,
  useAdminResolveAttendance,
  useAttendanceQueue,
  type QueueItem,
} from '@/hooks/useAttendance';
import { formatSessionWindow } from '@/utils/sessionTime';
import { reviewReasonText } from '@/utils/attendanceText';

const OUTCOMES = [
  { value: 'HELD', label: 'Class was held' },
  { value: 'TUTOR_MISS', label: 'Tutor miss' },
  { value: 'STUDENT_MISS', label: 'Student miss' },
] as const;

function Row({ item }: { item: QueueItem }) {
  const resolve = useAdminResolveAttendance();
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const decide = (outcome: (typeof OUTCOMES)[number]['value']) => {
    if (note.trim().length < 3) {
      setError('Add a short note explaining your decision.');
      return;
    }
    setError('');
    resolve.mutate(
      { sessionId: item.sessionId, outcome, note: note.trim() },
      {
        onSuccess: () => toast.success('Decision saved.'),
        onError: (e) => toast.error(apiMessage(e, 'Could not save the decision.')),
      }
    );
  };

  return (
    <div className="flex flex-col gap-3 rounded-md border p-4" data-testid="queue-item">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold">{item.subjectName ?? 'Class'}</h3>
        <StatusBadge
          status={item.state}
          severity={item.state === 'NEEDS_REVIEW' ? 'warning' : 'danger'}
        />
        <span className="text-s text-muted-foreground">
          {item.tutorName ?? 'Tutor'} ·{' '}
          {formatSessionWindow(item.scheduledStart, item.scheduledEnd)}
        </span>
      </div>

      <p className="text-s">
        {item.state === 'UNRESOLVED'
          ? 'Nobody answered.'
          : reviewReasonText(item.reviewReason) || 'Needs a decision.'}
      </p>
      {item.disputeReason && <p className="text-s">Dispute: “{item.disputeReason}”</p>}

      <ul className="text-s text-muted-foreground">
        <li>{item.hasLink ? 'Link was submitted' : 'No link was submitted'}</li>
        <li>{item.hasRecording ? 'Has a recording' : 'No recording'}</li>
        {item.actualDurationMinutes != null && <li>Tutor says {item.actualDurationMinutes} min</li>}
        {item.joins.map((j, i) => (
          <li key={`j${i}`}>
            {j.name ?? j.role ?? 'User'} ({j.role?.toLowerCase()}) clicked Join at{' '}
            {new Date(j.joinedAt).toLocaleTimeString()}
          </li>
        ))}
        {!item.joins.length && <li>Nobody clicked Join</li>}
        {item.answers.map((a, i) => (
          <li key={`a${i}`}>
            {a.name ?? a.role ?? 'User'} ({a.role?.toLowerCase()}):{' '}
            {a.answer.replace(/_/g, ' ').toLowerCase()}
            {a.reason ? ` (“${a.reason}”)` : ''}
            {a.durationMinutes ? `, ${a.durationMinutes} min` : ''}
          </li>
        ))}
      </ul>

      <Textarea
        aria-label="Decision note"
        placeholder="Note for the audit log"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={500}
      />
      {error && (
        <p role="alert" className="text-s text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {OUTCOMES.map((o) => (
          <Button
            key={o.value}
            size="sm"
            variant={o.value === 'HELD' ? 'primary' : 'secondary'}
            disabled={resolve.isPending}
            onClick={() => decide(o.value)}
          >
            {o.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function AttendanceQueue() {
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data, isLoading, isError } = useAttendanceQueue({ page, limit });

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <EmptyState message="Could not load the attendance queue." />;
  const items = data?.items ?? [];
  if (!items.length) return <EmptyState message="No classes need a decision." />;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / limit));

  return (
    <div className="flex flex-col gap-3">
      {items.map((i) => (
        <Row key={i.sessionId} item={i} />
      ))}
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
            Prev
          </Button>
          <span>
            Page {page} of {pages}
          </span>
          <Button size="sm" onClick={() => setPage(page + 1)} disabled={page >= pages}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
