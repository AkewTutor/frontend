import '@/components/common/workspacePicker.css';
import { ChevronDown, ArrowLeft, History, Inbox } from 'lucide-react';
import SupportBanner from '@/components/support/SupportBanner';
import { useState } from 'react';

import { useMyComplaintDetail, useMyComplaints } from '@/hooks/useComplaints';
import type { ComplaintStatus } from '@/types';
import ComplaintForm from '@/components/support/ComplaintForm';

import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';

const STATUS_OPTIONS: ComplaintStatus[] = ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'];

const humanize = (v: string) => {
  const s = v.replace(/_/g, ' ').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

function ComplaintDetails({ complaintId, id }: { complaintId: string; id: string }) {
  const { data, isLoading, isError, refetch } = useMyComplaintDetail(complaintId);

  return (
    <div
      id={id}
      className="mt-3 space-y-3 rounded-xl bg-muted/60 p-4 leading-relaxed [overflow-wrap:anywhere] motion-safe:animate-in motion-safe:fade-in"
    >
      {isLoading ? (
        <p role="status">Loading complaint details…</p>
      ) : isError || !data ? (
        <div>
          <p role="alert">Could not load complaint details.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="min-h-11 font-semibold text-primary underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words">{data.description}</p>
          {data.reporterMessage && (
            <div className="border-l-2 border-primary pl-3">
              <h3 className="font-bold">Message from support</h3>
              <p className="whitespace-pre-wrap">{data.reporterMessage}</p>
            </div>
          )}
          {data.resolutionAction && <p>Resolution: {humanize(data.resolutionAction)}</p>}
          {data.resolvedAt && (
            <p>
              Closed{' '}
              {new Date(data.resolvedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function SubmitComplaintPage() {
  const [showHistory, setShowHistory] = useState(false);
  return (
    <div className="mx-auto max-w-[900px] space-y-5 text-foreground">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Complaints</h1>
      <SupportBanner complaints />
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            {showHistory ? 'Complaint history' : 'New complaint'}
          </h2>
          <button
            type="button"
            aria-expanded={showHistory}
            aria-controls="complaint-history"
            onClick={() => setShowHistory(!showHistory)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-semibold text-primary hover:bg-muted motion-safe:transition-colors"
          >
            {showHistory ? (
              <>
                <ArrowLeft size={16} />
                Back to form
              </>
            ) : (
              <>
                <History size={16} />
                View history
              </>
            )}
          </button>
        </div>
        <section
          hidden={showHistory}
          aria-label="File a complaint"
          className="rounded-2xl border bg-card p-5 sm:p-6"
        >
          <ComplaintForm />
        </section>
        <div id="complaint-history" hidden={!showHistory}>
          {showHistory && <ComplaintHistory />}
        </div>
      </div>
    </div>
  );
}
function ComplaintHistory() {
  const [status, setStatus] = useState<ComplaintStatus | undefined>();
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { data, isLoading, error, refetch } = useMyComplaints(status, page);

  const complaints = data?.complaints ?? [];
  const limit = data?.limit ?? 20;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const resetHistory = (nextStatus?: ComplaintStatus) => {
    setStatus(nextStatus);
    setPage(1);
    setExpandedId(null);
  };

  return (
    <section
      aria-label="Your complaints"

      className="motion-safe:animate-in motion-safe:fade-in min-w-0 rounded-2xl border bg-card px-5 sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 py-5">
        <span className="text-sm font-semibold text-muted-foreground">
          {isLoading || error ? 'Status' : total + (total === 1 ? ' complaint' : ' complaints')}
        </span>
        <select
          aria-label="Filter by status"
          className="workspace-picker min-h-11 rounded-xl border bg-card px-3 text-sm font-medium"
          value={status ?? ''}
          onChange={(e) =>
            resetHistory((e.target.value || undefined) as ComplaintStatus | undefined)
          }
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
        <p
          role="status"
          className="border-t py-8 text-center text-sm text-muted-foreground motion-safe:animate-pulse"
        >
          Loading your complaints...
        </p>
      ) : error ? (
        <div className="border-t py-6 text-center text-sm">
          <p role="alert">Could not load your complaints.</p>
          <button
            type="button"
            className="min-h-11 font-bold text-primary underline"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <div role="status" className="border-t py-10 text-center text-sm text-muted-foreground">
          <Inbox className="mx-auto mb-3 text-primary" size={30} />
          {status ? 'No complaints match this status.' : 'You have not filed any complaints.'}
        </div>
      ) : (
        <>
          <ul className="divide-y border-t">
            {complaints.map((c) => {
              const expanded = expandedId === c.id;
              const detailsId = `complaint-details-${c.id}`;
              return (
                <li key={c.id} data-testid={`complaint-${c.id}`} className="py-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 max-[480px]:flex-col max-[480px]:items-start">
                    <span>
                      <span className="block font-bold">{humanize(c.category)}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        Filed{' '}
                        {new Date(c.createdAt).toLocaleDateString(undefined, {
                          dateStyle: 'medium',
                        })}
                      </span>
                    </span>
                    <div className="flex flex-wrap items-center gap-2 max-[480px]:w-full max-[480px]:justify-between">
                      <StatusBadge
                        status={c.status}
                        className="text-xs bg-muted text-foreground data-[status=RESOLVED]:bg-teal-50 data-[status=RESOLVED]:text-teal-900 data-[status=UNDER_REVIEW]:bg-amber-50 data-[status=UNDER_REVIEW]:text-amber-900 dark:data-[status=RESOLVED]:bg-teal-950 dark:data-[status=RESOLVED]:text-teal-200 dark:data-[status=UNDER_REVIEW]:bg-amber-950 dark:data-[status=UNDER_REVIEW]:text-amber-200"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-11 rounded-xl px-1.5 text-sm font-semibold text-primary hover:bg-muted"
                        size="sm"
                        aria-expanded={expanded}
                        aria-controls={expanded ? detailsId : undefined}
                        onClick={() => setExpandedId(expanded ? null : c.id)}
                      >
                        {expanded ? 'Hide details' : 'View details'}
                        <ChevronDown size={15} className={expanded ? 'rotate-180' : ''} />
                      </Button>
                    </div>
                  </div>
                  {expanded && <ComplaintDetails complaintId={c.id} id={detailsId} />}
                </li>
              );
            })}
          </ul>
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-1 border-t py-4 text-sm">
              <Button
                variant="secondary"
                size="sm"
                className="min-h-11 rounded-xl border px-2 text-sm"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => p - 1);
                  setExpandedId(null);
                }}
              >
                Previous
              </Button>
              <span>
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                className="min-h-11 rounded-xl border px-2 text-sm"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => p + 1);
                  setExpandedId(null);
                }}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
