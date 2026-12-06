import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useMyComplaintDetail, useMyComplaints } from '@/hooks/useComplaints';
import type { ComplaintStatus } from '@/types';
import ComplaintForm from '@/components/support/ComplaintForm';
import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';

const STATUS_OPTIONS: ComplaintStatus[] = ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'];

const humanize = (v: string) => {
  const s = v.replace(/_/g, ' ').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

function ComplaintDetails({ complaintId, id }: { complaintId: string; id: string }) {
  const { data, isLoading, isError } = useMyComplaintDetail(complaintId);

  return (
    <div id={id} className="space-y-2 border-t border-neutral-200 pt-2">
      {isLoading ? (
        <p role="status">Loading complaint details…</p>
      ) : isError || !data ? (
        <p role="alert">Could not load complaint details.</p>
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words">{data.description}</p>
          {data.reporterMessage && <p>Message from support: {data.reporterMessage}</p>}
          {data.resolutionAction && <p>Resolution: {humanize(data.resolutionAction)}</p>}
          {data.resolvedAt && <p>Closed {new Date(data.resolvedAt).toLocaleDateString()}</p>}
        </>
      )}
    </div>
  );
}

export default function SubmitComplaintPage() {
  const [status, setStatus] = useState<ComplaintStatus | undefined>();
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { data, isLoading, error } = useMyComplaints(status, page);

  const complaints = data?.complaints ?? [];
  const limit = data?.limit ?? 20;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handleStatus = (e: ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value ? (e.target.value as ComplaintStatus) : undefined);
    setPage(1);
    setExpandedId(null);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-space-lg p-6">
      <section aria-label="File a complaint" className="space-y-space-md">
        <h1 className="text-heading font-bold">File a complaint</h1>
        <ComplaintForm />
      </section>

      <section aria-label="Your complaints" className="space-y-space-sm">
        <div className="flex items-center justify-between gap-space-sm">
          <h2 className="text-l font-bold">Your complaints</h2>
          <select
            aria-label="Filter by status"
            className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm"
            value={status ?? ''}
            onChange={handleStatus}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {humanize(s)}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <p>Loading your complaints...</p>
        ) : error ? (
          <EmptyState message="Could not load your complaints." />
        ) : complaints.length === 0 ? (
          <EmptyState message="You have not filed any complaints." />
        ) : (
          <>
            <ul className="grid gap-space-sm">
              {complaints.map((c) => {
                const expanded = expandedId === c.id;
                const detailsId = `complaint-details-${c.id}`;
                return (
                  <li
                    key={c.id}
                    data-testid={`complaint-${c.id}`}
                    className="space-y-2 rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-space-sm">
                      <span>
                        <span className="block font-medium">{humanize(c.category)}</span>
                        <span className="block text-muted-foreground">
                          Filed {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={c.status} />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-expanded={expanded}
                          aria-controls={expanded ? detailsId : undefined}
                          onClick={() => setExpandedId(expanded ? null : c.id)}
                        >
                          {expanded ? 'Hide details' : 'View details'}
                        </Button>
                      </div>
                    </div>
                    {expanded && <ComplaintDetails complaintId={c.id} id={detailsId} />}
                  </li>
                );
              })}
            </ul>
            {totalPages > 1 && (
              <div className="flex items-center gap-space-sm">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
