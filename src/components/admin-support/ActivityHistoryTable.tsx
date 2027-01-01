import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { totalPages as getTotalPages } from '@/lib/totalPages';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ROUTES } from '@/constants';
import { useActivityHistory } from '@/hooks/useAdminReporting';
import type { ActivityEvent, ActivityEventType } from '@/types';
import AttentionPanel from './AttentionPanel';
import ActivityPie from './ActivityPie';
import { categories, category } from './activityCategories';

const LIMIT = 20;

type DateRange = '7d' | '30d' | '90d' | '1y' | 'all';

const DATE_RANGES: { value: DateRange; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '1y', label: 'Last year' },
  { value: 'all', label: 'All time' },
];

// Only entity types that already have an admin route; anything else is plain text.
const ENTITY_ROUTES: Record<string, string> = {
  ComplaintReport: ROUTES.ADMIN_DISPUTES,
  TutorProfile: ROUTES.ADMIN_TUTOR_VERIFICATION,
  Refund: ROUTES.ADMIN_REFUNDS,
  Payout: ROUTES.ADMIN_PAYOUTS,
};

function readable(value: string) {
  return value[0] + value.slice(1).toLowerCase().replaceAll('_', ' ');
}

function personLabel(type: ActivityEventType) {
  if (type === 'DISPUTE') return 'Filed by';
  if (type === 'PAYMENT' || type === 'REFUND') return 'Student';
  return 'Tutor';
}

function describeEvent(event: ActivityEvent) {
  if (event.category) return readable(event.category);
  if (event.subject) return event.subject;
  if (event.amountEtb !== undefined)
    return Number(event.amountEtb).toLocaleString(undefined, {
      style: 'currency',
      currency: 'ETB',
    });
  return '#' + event.relatedEntityId.slice(0, 8);
}

export default function ActivityHistoryTable({
  search = '',
  clearSearch,
}: {
  search?: string;
  clearSearch?: () => void;
}) {
  const report = useRef<HTMLElement>(null);
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [eventType, setEventType] = useState<ActivityEventType | ''>('');
  const overview = useActivityHistory({ page: 1, limit: LIMIT, dateRange }, !!eventType);
  const { data, isLoading, isError, refetch } = useActivityHistory({
    page,
    limit: LIMIT,
    dateRange,
    eventType: eventType || undefined,
  });
  const breakdown = eventType ? overview.data : data;
  const totalPages = getTotalPages(data);
  const queue = eventType && data?.events[0] && ENTITY_ROUTES[data.events[0].relatedEntityType];
  const showDetails = eventType && eventType !== 'TUTOR_VERIFICATION';

  function select(type: ActivityEventType | '') {
    setEventType(type);
    setPage(1);
    clearSearch?.();
  }
  const rows =
    data?.events.filter((row) =>
      [
        category(row.eventType).label,
        describeEvent(row),
        row.summary,
        row.personName,
        row.currentStatus?.replaceAll('_', ' '),
        row.relatedEntityId,
      ]
        .join(' ')
        .toLowerCase()
        .includes(search)
    ) ?? [];

  return (
    <>
      <div className="report-overview">
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Activity breakdown</h2>
              <p className="text-xs text-muted-foreground">
                Select a slice or category to see its records.
              </p>
            </div>
            <select
              aria-label="Date range"
              className="workspace-picker min-h-9 rounded-xl border bg-card px-3 text-sm font-medium"
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value as DateRange);
                select('');
              }}
            >
              {DATE_RANGES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {breakdown && (
            <ActivityPie
              data={breakdown}
              selected={eventType}
              onSelect={(type) => {
                select(type);
                if (
                  report.current &&
                  report.current.getBoundingClientRect().top > window.innerHeight - 230
                ) {
                  report.current.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'instant'
                      : 'smooth',
                    block: 'start',
                  });
                }
              }}
            />
          )}
          {!breakdown && (eventType ? overview.isLoading : isLoading) && (
            <p className="py-8 text-sm text-muted-foreground">Loading totals…</p>
          )}
          {eventType && overview.isError && (
            <p role="alert" className="text-sm">
              Could not refresh totals.{' '}
              <button className="underline" onClick={() => overview.refetch()}>
                Try again
              </button>
            </p>
          )}
          {!eventType && isError && !data && (
            <p className="text-sm text-muted-foreground">Totals unavailable</p>
          )}
        </section>
        <AttentionPanel />
      </div>
      <section
        ref={report}
        className="scroll-mt-20 report-panel rounded-2xl border bg-card px-3 py-4 sm:px-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 aria-live="polite" className="text-lg font-bold">
              {eventType ? category(eventType).label : 'Activity history'}
              {data && (
                <span className="ml-2 text-sm font-medium text-muted-foreground">
                  {data.total.toLocaleString()}
                </span>
              )}
            </h2>
            {eventType && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {DATE_RANGES.find((o) => o.value === dateRange)?.label}
                {queue && (
                  <Link
                    className="inline-flex items-center gap-1 font-semibold text-primary"
                    to={queue}
                  >
                    Open queue <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {eventType && (
              <button
                type="button"
                onClick={() => select('')}
                className="text-sm font-semibold text-primary"
              >
                Clear filter
              </button>
            )}
            <select
              aria-label="Event type"
              value={eventType}
              onChange={(e) => select(e.target.value as ActivityEventType | '')}
              className="workspace-picker min-h-9 max-w-full rounded-xl border bg-card px-3 text-sm font-medium"
            >
              <option value="">All events</option>
              {categories.map((type) => (
                <option key={type} value={type}>
                  {category(type).label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {isLoading && (
          <p role="status" className="text-sm text-muted-foreground">
            Loading activity…
          </p>
        )}
        {isError && (
          <p role="alert" className="text-sm text-destructive">
            Could not load activity history.{' '}
            <button className="min-h-11 px-2 text-primary underline" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
        {data && !data.events.length && (
          <p className="py-5 text-center text-sm text-muted-foreground">
            No activity for these filters.
          </p>
        )}
        {data && !!data.events.length && !rows.length && (
          <p role="status" className="py-4 text-sm text-muted-foreground">
            No matching events on this page.
          </p>
        )}
        {!!rows.length && (
          <Table className="activity-records">
            <TableHeader>
              <TableRow>
                <TableHead>{showDetails ? 'Details' : 'Event'}</TableHead>
                <TableHead>{eventType ? 'Reference' : 'Details'}</TableHead>
                <TableHead>Current status</TableHead>
                <TableHead>Recorded</TableHead>
                {!eventType && (
                  <TableHead>
                    <span className="sr-only">Open section</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((ev) => {
                const to = ENTITY_ROUTES[ev.relatedEntityType];
                const status = ev.currentStatus ? readable(ev.currentStatus) : '—';
                const time = new Date(ev.occurredAt);
                return (
                  <TableRow key={ev.id}>
                    <TableCell data-label="Name">
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: category(ev.eventType).color }}
                        />
                        {showDetails
                          ? describeEvent(ev)
                          : ev.eventType === 'BOOKING'
                            ? 'Learning group created'
                            : ev.summary}
                      </span>
                      {ev.personName && (
                        <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                          {personLabel(ev.eventType)}{' '}
                          <bdi className="font-semibold text-foreground">{ev.personName}</bdi>
                        </span>
                      )}
                    </TableCell>
                    <TableCell data-label="Details">
                      {eventType ? (
                        <span className="text-xs text-muted-foreground" title={ev.relatedEntityId}>
                          #{ev.relatedEntityId.slice(0, 8)}
                        </span>
                      ) : (
                        describeEvent(ev)
                      )}
                    </TableCell>
                    <TableCell data-label="Current status">
                      <span
                        data-state={ev.currentStatus}
                        className="inline-block rounded-lg bg-muted px-2 py-1 text-xs font-medium"
                      >
                        {status}
                      </span>
                    </TableCell>
                    <TableCell data-label="Recorded">
                      <time dateTime={ev.occurredAt}>
                        {time.toLocaleDateString(undefined, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        ·{' '}
                        {time.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                      </time>
                    </TableCell>
                    {!eventType && (
                      <TableCell data-label="Section">
                        {to && (
                          <Link
                            className="inline-flex items-center gap-1 text-primary"
                            aria-label={'Open ' + category(ev.eventType).label}
                            to={to}
                          >
                            Queue <ArrowUpRight size={14} />
                          </Link>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        {totalPages > 1 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-1">
            <Button
              variant="secondary"
              size="sm"
              className="min-h-9 rounded-lg border px-2 text-xs sm:px-4"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-s">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              className="min-h-9 rounded-lg border px-2 text-xs sm:px-4"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
