import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { apiMessage, useDisputeAttendance, type MyAttendance } from '@/hooks/useAttendance';
import { resolutionText } from '@/utils/attendanceText';

/** Decided / in-review state of one class, with the one-time dispute (48 h). Shared by all roles. */
export default function AttendanceOutcome({ info }: { info: MyAttendance }) {
  const dispute = useDisputeAttendance(info.sessionId);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (info.state === 'OPEN') return null;

  const send = () => {
    if (reason.trim().length < 3) {
      setError('Please explain why you disagree (at least 3 characters).');
      return;
    }
    setError('');
    dispute.mutate(
      { reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success('Sent to an admin for review.');
          setOpen(false);
        },
        onError: (e) => toast.error(apiMessage(e, 'Could not send the dispute.')),
      }
    );
  };

  return (
    <div
      className="flex max-w-xl flex-col gap-2 rounded-md border p-4"
      data-testid="attendance-outcome"
    >
      {info.state === 'RESOLVED' && <p>{resolutionText(info.resolution)}</p>}
      {info.state === 'NEEDS_REVIEW' && (
        <p>The answers for this class do not match, so an admin is reviewing it.</p>
      )}
      {info.state === 'UNRESOLVED' && <p>Nobody answered, so an admin will decide.</p>}

      {info.canDispute && !open && (
        <Button size="sm" variant="secondary" className="self-start" onClick={() => setOpen(true)}>
          I disagree with this
        </Button>
      )}
      {open && (
        <div className="flex flex-col gap-2">
          <Textarea
            aria-label="Why do you disagree?"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
          />
          {error && (
            <p role="alert" className="text-s text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={send} disabled={dispute.isPending}>
              Send to admin
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
          <p className="text-s text-muted-foreground">You can dispute an outcome once.</p>
        </div>
      )}
    </div>
  );
}
