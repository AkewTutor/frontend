import { toast } from 'sonner';
import type { AxiosError } from 'axios';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { usePendingReschedules, useReviewReschedule } from '@/hooks/useAdminReschedules';
import { formatLabel, formatSessionWindow } from '@/utils/sessionTime';

function apiMessage(error: unknown, fallback: string): string {
  return (error as AxiosError<{ message?: string }> | null)?.response?.data?.message ?? fallback;
}

export default function RescheduleReviewPage() {
  const { data, isLoading, error } = usePendingReschedules();
  const review = useReviewReschedule();
  const requests = data?.requests ?? [];

  const decide = (requestId: string, decision: 'APPROVE' | 'REJECT') =>
    review.mutate(
      { requestId, decision },
      {
        onSuccess: () =>
          toast.success(
            decision === 'APPROVE'
              ? 'Reschedule approved. The class has been moved.'
              : 'Reschedule rejected. The class stays as it is.'
          ),
        onError: (e) =>
          toast.error(apiMessage(e, 'Could not save the decision. Please try again.')),
      }
    );

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-semibold">Reschedule requests</h1>
      <p className="text-s text-muted-foreground">
        Requests made after the 2 free reschedules of the month. The class moves only if you
        approve.
      </p>

      {isLoading ? (
        <p>Loading...</p>
      ) : error ? (
        <EmptyState message="Could not load reschedule requests." />
      ) : requests.length === 0 ? (
        <EmptyState message="No reschedule requests are waiting for review." />
      ) : (
        requests.map((r) => {
          const who = r.requestedBy.name ?? r.requestedBy.email ?? 'Unknown user';
          const chip = formatLabel(r.format, null);
          return (
            <div key={r.id} className="flex flex-col gap-3 rounded-md border p-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">{r.subjectName ?? 'Class'}</h2>
                {chip && (
                  <span className="w-fit rounded-pill bg-ink/5 px-3 py-1 text-s">{chip}</span>
                )}
                <p className="text-s text-muted-foreground">
                  Requested by {who} ({r.requestedBy.role.toLowerCase()}) on{' '}
                  {new Date(r.createdAt).toLocaleString()}
                </p>
              </div>
              <p>
                Current time: <strong>{formatSessionWindow(r.currentStart, r.currentEnd)}</strong>
              </p>
              <p>
                Requested start: <strong>{new Date(r.requestedNewStart).toLocaleString()}</strong>
              </p>
              <div className="flex gap-3">
                <Button
                  size="sm"
                  disabled={review.isPending}
                  onClick={() => decide(r.id, 'APPROVE')}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={review.isPending}
                  onClick={() => decide(r.id, 'REJECT')}
                >
                  Reject
                </Button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
