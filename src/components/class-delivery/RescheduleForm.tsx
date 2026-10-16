import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { useRequestReschedule, type RescheduleClassification } from '@/hooks/useReschedule';
import { classifyReschedule } from '@/lib/classifyReschedule';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/constants';

interface RescheduleFormProps {
  session: { id: string; scheduledStart: string };
  onSuccess?: () => void;
}

/** "2026-10-15T14:36" in the viewer's local time, for the picker's min attribute. */
function localInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function zoneLabel(): string {
  return (
    new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
      .formatToParts(new Date())
      .find((p) => p.type === 'timeZoneName')?.value ?? 'your local time'
  );
}

export default function RescheduleForm({ session, onSuccess }: RescheduleFormProps) {
  const [requestedNewStart, setRequestedNewStart] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewClassification, setPreviewClassification] =
    useState<RescheduleClassification | null>(null);

  const { mutate, data, error, isPending, isSuccess } = useRequestReschedule();

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRequestedNewStart(val);
    setLocalError(null);
    if (val) {
      setPreviewClassification(classifyReschedule(session.scheduledStart, new Date()));
    } else {
      setPreviewClassification(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestedNewStart) return;

    const picked = new Date(requestedNewStart);
    if (Number.isNaN(picked.getTime()) || picked.getTime() <= Date.now()) {
      setLocalError('Pick a time in the future.');
      return;
    }

    mutate(
      {
        sessionId: session.id,
        requestedNewStart: picked.toISOString(),
      },
      {
        onSuccess: () => {
          onSuccess?.();
        },
      }
    );
  };

  if (isSuccess && data) {
    return (
      <div className="flex max-w-lg flex-col gap-4 rounded-md border p-6">
        <div className="flex items-center gap-3">
          <FontAwesomeIcon icon={faCircleCheck} className="text-2xl text-success" aria-hidden />
          <h2 className="text-xl font-semibold">
            {data.status === 'PENDING_REVIEW'
              ? 'Reschedule request sent for admin review'
              : 'Reschedule request confirmed'}
          </h2>
        </div>
        {data.status === 'PENDING_REVIEW' ? (
          <p>
            You have used your free reschedules for this month. Your class stays at its current time
            until an admin approves the move to{' '}
            <strong>{new Date(data.requestedNewStart).toLocaleString()}</strong>.
          </p>
        ) : (
          <p>
            Your class has been moved to{' '}
            <strong>{new Date(data.requestedNewStart).toLocaleString()}</strong>.
          </p>
        )}
        <p className="text-s text-muted-foreground">Notice provided: {data.noticeHours} hours</p>
        <p>
          {data.status === 'PENDING_REVIEW' ? (
            <>
              Status: <StatusBadge status="PENDING_ADMIN_REVIEW" severity="warning" />
            </>
          ) : (
            <>
              Classification: <StatusBadge status={data.classification} />
            </>
          )}
        </p>

        {data.classification === 'SAME_DAY_MISS' && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-s border border-danger/40 bg-danger/10 p-3 text-s text-danger"
          >
            <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5" aria-hidden />
            <p>
              <strong>Warning:</strong> A missed-session record was created because this reschedule
              was requested with less than 12 hours notice.
              {data.sessionMissId && <span> Miss Record ID: {data.sessionMissId}</span>}
            </p>
          </div>
        )}

        <Link to={ROUTES.STUDENT_UPCOMING_CLASSES} className="text-primary hover:underline">
          Back to Upcoming Classes
        </Link>
      </div>
    );
  }

  let errorMessage = localError ?? '';
  if (!errorMessage && error) {
    errorMessage =
      (error.response?.data as { message?: string } | undefined)?.message ||
      'An error occurred while requesting reschedule.';
  }
  const availabilityHint = /availability/i.test(errorMessage);

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-lg flex-col gap-5 rounded-md border p-6"
    >
      <p className="text-s text-muted-foreground">
        Choose a new time inside your tutor&apos;s weekly availability. You get 2 free reschedules a
        month, and a change less than 12 hours before class counts as a missed class.
      </p>

      <div className="flex flex-col gap-2">
        <Label htmlFor="newTime">New time ({zoneLabel()})</Label>
        <Input
          id="newTime"
          type="datetime-local"
          value={requestedNewStart}
          min={localInputValue(new Date())}
          onChange={handleTimeChange}
          data-testid="datetime-input"
          error={Boolean(errorMessage)}
          aria-describedby={errorMessage ? 'reschedule-error' : undefined}
        />
        {errorMessage && (
          <div
            id="reschedule-error"
            role="alert"
            className="flex items-start gap-2 rounded-s border border-danger/40 bg-danger/10 p-3 text-s text-danger"
          >
            <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5" aria-hidden />
            <div className="flex flex-col gap-1">
              <p>{errorMessage}</p>
              {availabilityHint && (
                <span className="text-muted-foreground">
                  Try another day or hour your tutor teaches. Times are in {zoneLabel()}.
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {previewClassification && (
        <div className="flex flex-wrap items-center gap-2 text-s">
          <span>This request will count as:</span>
          <StatusBadge status={previewClassification} />
          <span className="text-muted-foreground">(based on the current class start)</span>
        </div>
      )}

      <div className="flex items-center gap-4">
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!requestedNewStart || isPending}
        >
          {isPending ? 'Submitting...' : 'Request Reschedule'}
        </Button>
        <Link to={ROUTES.STUDENT_UPCOMING_CLASSES} className="text-sm text-primary hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
