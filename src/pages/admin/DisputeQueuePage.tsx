import { useState, useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  CalendarClock,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  CreditCard,
  MessageSquareText,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  useDisputeQueue,
  useReviewDispute,
  useResolveDispute,
  type DisputeQueueItem,
} from '@/hooks/useAdminDisputes';
import type { ComplaintStatus, ComplaintCategory } from '@/types';
import DisputeCard, { type DisputeResolutionBody } from '@/components/admin-support/DisputeCard';
import CardArtMotion from '@/components/common/CardArtMotion';
import StatusBadge from '@/components/common/StatusBadge';
import { disputeErrorMessage } from '@/utils/disputeError';
import '@/components/common/workspacePicker.css';
import './disputes.css';

const statuses: ComplaintStatus[] = ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'];
const icons = {
  SESSION_ISSUE: CalendarClock,
  TUTOR_CONDUCT: ShieldAlert,
  PAYMENT_ISSUE: CreditCard,
  MESSAGE_ISSUE: MessageSquareText,
  OTHER: CircleHelp,
};
const categories = Object.keys(icons) as ComplaintCategory[];
const label = (value: string) => value[0] + value.slice(1).toLowerCase().replaceAll('_', ' ');
const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function ReviewDrawer({ item, onClose }: { item: DisputeQueueItem; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useReviewDispute(item.id);
  const resolve = useResolveDispute();
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  function save(body: DisputeResolutionBody) {
    if (resolve.isPending) return;
    resolve.mutate(
      { complaintId: item.id, ...body },
      {
        onSuccess: (result) => {
          const n = result.affectedCohortIds?.length ?? 0;
          if (n > 0)
            toast.warning(
              `Tutor suspended. ${n} active class${n === 1 ? '' : 'es'} now need a new tutor (see Manual assignment).`
            );
          else toast.success('Dispute updated.');
          onClose();
        },
      }
    );
  }
  return (
    <dialog
      ref={dialog}
      className="dispute-drawer"
      aria-labelledby="review-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!resolve.isPending) onClose();
      }}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-card px-5 py-3">
        <h2 id="review-title" className="text-lg font-bold">
          Complaint{' '}
          <span className="text-sm font-medium text-muted-foreground">#{item.id.slice(0, 8)}</span>
        </h2>
        <button
          type="button"
          aria-label="Close review"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          disabled={resolve.isPending}
          onClick={onClose}
        >
          <X size={19} />
        </button>
      </header>
      <div className="p-5">
        {detail.isLoading ? (
          <p role="status">Loading dispute...</p>
        ) : detail.error || !detail.data ? (
          <div role="alert">
            Could not load this dispute.{' '}
            <button onClick={() => detail.refetch()} className="font-bold text-primary">
              Try again
            </button>
          </div>
        ) : (
          <DisputeCard
            complaint={detail.data}
            reporterName={item.reporterName}
            onResolve={save}
            isSubmitting={resolve.isPending}
          />
        )}
        {resolve.error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {disputeErrorMessage(resolve.error)}
          </p>
        )}
      </div>
    </dialog>
  );
}

export default function DisputeQueuePage() {
  const [params, setParams] = useSearchParams();
  const status = statuses.find((s) => s === params.get('status'));
  const category = categories.find((c) => c === params.get('category'));
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<DisputeQueueItem | null>(null);
  const queue = useDisputeQueue(status, category, page);
  const { complaints = [], limit = 20, total = 0 } = queue.data ?? {};
  const pages = Math.max(1, Math.ceil(total / limit));
  // A resolved case can remove the last row from a filtered page.
  useLayoutEffect(() => {
    if (!queue.data || page <= pages || queue.error) return;
    const next = new URLSearchParams(params);
    next.set('page', String(pages));
    setParams(next, { replace: true });
  }, [queue.data, queue.error, page, pages, params, setParams]);
  const query = search.trim().toLowerCase().replace(/^#/, '');
  const rows = complaints.filter((row) =>
    [row.reporterName, row.id, label(row.reporterRole), label(row.category)]
      .join(' ')
      .toLowerCase()
      .includes(query)
  );
  function change(name: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(name, value);
    else next.delete(name);
    setSearch('');
    setParams(next, { replace: true });
  }
  return (
    <div className="disputes mx-auto max-w-[1200px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Disputes</h1>
        <label className="flex min-h-10 w-full items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary sm:w-80">
          <Search size={17} className="text-muted-foreground" />
          <input
            type="search"
            aria-label="Search this page"
            placeholder="Search this page by reporter or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
      </div>
      <div className="relative isolate flex items-center justify-between gap-4 overflow-hidden rounded-2xl bg-linear-to-r from-[#003b46] to-[#087579] px-5 py-6 text-white sm:px-7">
        <div>
          <h2 className="text-lg font-bold sm:text-2xl">Complaint review</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#d1f1ef]">
            Review complaints and send updates to reporters.
          </p>
        </div>
        <CardArtMotion>
          <div
            aria-hidden
            className="relative mr-3 grid size-14 shrink-0 place-items-center sm:mr-10 sm:size-20"
          >
            <div className="card-orbit absolute -inset-2 rounded-full border border-dashed border-white/35">
              <span className="absolute top-0 left-1/2 size-2 rounded-full bg-[#87e0d1]" />
            </div>
            <ClipboardCheck className="size-[72%] -rotate-12 text-[#b4eee6]" strokeWidth={1.6} />
            <MessageSquareText className="card-spark absolute right-0 bottom-1 size-[42%] rounded-xl bg-[#ff927e] p-1.5 text-[#003b46]" />
          </div>
        </CardArtMotion>
      </div>
      <section aria-label="Dispute queue" className="rounded-2xl border bg-card px-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b py-4">
          <h2 className="text-lg font-bold">
            Queue{' '}
            {queue.data && (
              <span className="ml-1 text-sm font-medium text-muted-foreground">
                {query ? rows.length : total}
              </span>
            )}
          </h2>
          <div className="case-filters flex max-w-full flex-wrap gap-2">
            <select
              aria-label="Filter by status"
              className="workspace-picker"
              value={status ?? ''}
              onChange={(e) => change('status', e.target.value)}
            >
              <option value="">All statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {label(s)}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by category"
              className="workspace-picker"
              value={category ?? ''}
              onChange={(e) => change('category', e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {label(c)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {queue.isLoading ? (
          <p role="status" className="py-8 text-center text-sm">
            Loading disputes...
          </p>
        ) : queue.error ? (
          <div className="py-8 text-center text-sm" role="alert">
            <p>Could not load the dispute queue.</p>
            <button className="mt-2 font-bold text-primary" onClick={() => queue.refetch()}>
              Try again
            </button>
          </div>
        ) : !rows.length ? (
          <div role="status" className="py-10 text-center text-sm text-muted-foreground">
            {query
              ? 'No matching complaints on this page.'
              : 'Queue clear. No disputes match these filters.'}
            {(query || status || category || page > 1) && (
              <button
                className="mx-auto mt-2 block font-bold text-primary"
                onClick={() => {
                  setSearch('');
                  setParams({}, { replace: true });
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y">
            {rows.map((c) => {
              const Icon = icons[c.category];
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    data-testid={'dispute-row-' + c.id}
                    aria-haspopup="dialog"
                    onClick={() => setSelected(c)}
                    className="complaint-row group"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="case-icon" data-category={c.category}>
                        <Icon size={18} />
                      </span>
                      <span>
                        <strong className="block">{label(c.category)}</strong>
                        <span className="case-meta">#{c.id.slice(0, 8)}</span>
                      </span>
                    </span>
                    <span className="case-person">
                      <bdi className="block font-semibold">
                        {c.reporterName || label(c.reporterRole)}
                      </bdi>
                      {c.reporterName && <span className="case-meta">{label(c.reporterRole)}</span>}
                    </span>
                    <time dateTime={c.createdAt} className="case-meta">
                      {dateFormat.format(new Date(c.createdAt))}
                    </time>
                    <StatusBadge status={c.status} className="case-status" />
                    <ChevronRight
                      className="case-arrow text-muted-foreground group-hover:text-primary"
                      size={16}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {!queue.error && pages > 1 && (
          <div className="flex items-center justify-between gap-1 border-t py-3 text-sm">
            <button
              className="case-page"
              disabled={page <= 1}
              onClick={() => change('page', String(page - 1))}
            >
              Previous
            </button>
            <span>
              Page {page} of {pages}
            </span>
            <button
              className="case-page"
              disabled={page >= pages}
              onClick={() => change('page', String(page + 1))}
            >
              Next
            </button>
          </div>
        )}
      </section>
      {selected && <ReviewDrawer item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
