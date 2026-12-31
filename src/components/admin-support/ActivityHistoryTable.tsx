import { useState } from 'react';
import { Link } from 'react-router-dom';

import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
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
import type { ActivityEventType } from '@/types';

const LIMIT = 20;

type DateRange = '7d' | '30d' | '90d' | '1y' | 'all';

const DATE_RANGES: { value: DateRange; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '1y', label: 'Last year' },
  { value: 'all', label: 'All time' },
];

const EVENT_TYPES: { value: ActivityEventType; label: string }[] = [
  { value: 'BOOKING', label: 'Booking' },
  { value: 'PAYMENT', label: 'Payment' },
  { value: 'DISPUTE', label: 'Dispute' },
  { value: 'TUTOR_VERIFICATION', label: 'Tutor verification' },
  { value: 'REFUND', label: 'Refund' },
  { value: 'PAYOUT', label: 'Payout' },
];

// Only entity types that already have an admin route; anything else is plain text.
const ENTITY_ROUTES: Record<string, string> = {
  ComplaintReport: ROUTES.ADMIN_DISPUTES,
  TutorProfile: ROUTES.ADMIN_TUTOR_VERIFICATION,
  Refund: ROUTES.ADMIN_REFUNDS,
  Payout: ROUTES.ADMIN_PAYOUTS,
};

export default function ActivityHistoryTable({ search = '' }: { search?: string }) {
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [eventType, setEventType] = useState<ActivityEventType | ''>('');

  const { data, isLoading, isError, refetch } = useActivityHistory({
    page,
    limit: LIMIT,
    dateRange,
    eventType: eventType || undefined,
  });

  const totalPages = getTotalPages(data);

  const rows =
    data?.events.filter((row) =>
      (row.summary + ' ' + row.eventType.replaceAll('_', ' ')).toLowerCase().includes(search)
    ) ?? [];
  return (
    <section className="report-panel space-y-2 rounded-2xl border bg-card p-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Activity history</h2>
        <div className="flex flex-wrap gap-3">
          <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium">
            Date range
            <select
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value as DateRange);
                setPage(1);
              }}
              className="workspace-picker min-h-9 rounded-xl border bg-card px-3"
            >
              {DATE_RANGES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium">
            Event type
            <select
              value={eventType}
              onChange={(e) => {
                setEventType(e.target.value as ActivityEventType | '');
                setPage(1);
              }}
              className="workspace-picker min-h-9 rounded-xl border bg-card px-3"
            >
              <option value="">All</option>
              {EVENT_TYPES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {isLoading && (
        <p role="status" className="text-s text-muted-foreground">
          Loading activity…
        </p>
      )}
      {isError && (
        <p role="alert" className="text-s text-destructive">
          Could not load activity history.{' '}
          <button className="min-h-11 px-2 text-primary underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      {data && data.events.length === 0 && <EmptyState message="No activity for these filters." />}

      {data && data.events.length > 0 && (
        <>
          {rows.length === 0 ? (
            <p role="status" className="py-4 text-sm text-muted-foreground">
              No matching events on this page.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Summary</TableHead>
                    <TableHead>Entity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((ev) => {
                    const to = ENTITY_ROUTES[ev.relatedEntityType];
                    return (
                      <TableRow key={ev.id}>
                        <TableCell data-label="Time">
                          {new Date(ev.occurredAt).toLocaleString()}
                        </TableCell>
                        <TableCell data-label="Type">
                          <StatusBadge
                            className="text-xs px-2 py-1 bg-muted text-primary"
                            status={ev.eventType}
                          />
                        </TableCell>
                        <TableCell data-label="Summary">{ev.summary}</TableCell>
                        <TableCell data-label="Entity">
                          {to ? (
                            <Link to={to} className="text-primary underline">
                              View
                            </Link>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-1">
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
        </>
      )}
    </section>
  );
}
