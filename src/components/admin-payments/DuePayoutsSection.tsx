import { useState } from 'react';
import { toast } from 'sonner';

import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDuePayouts, useGenerateForTutor } from '@/hooks/useDuePayouts';
import { formatMoney } from '@/lib/money';
import type { DuePayout } from '@/types';

const FILTERS = [
  { value: '', label: 'All due' },
  { value: 'OVERDUE', label: 'Overdue' },
  { value: 'TODAY', label: 'Due today' },
  { value: '1', label: 'In 1 day' },
  { value: '2', label: 'In 2 days' },
  { value: '3', label: 'In 3 days' },
];

const date = (iso: string) => new Date(iso).toLocaleDateString();

function dueText(d: DuePayout): string {
  if (d.daysLeft < 0) return `${-d.daysLeft} day(s) overdue`;
  if (d.daysLeft === 0) return 'Due today';
  return `Due in ${d.daysLeft} day(s)`;
}

function apiMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string } } };
  return e.response?.data?.message ?? fallback;
}

export default function DuePayoutsSection() {
  const [filter, setFilter] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const { data, isLoading, isError } = useDuePayouts(filter);
  const generate = useGenerateForTutor();

  const handleGenerate = (d: DuePayout) => {
    setPendingId(d.tutorId);
    generate.mutate(
      { tutorId: d.tutorId, periodStart: d.cycleStart, periodEnd: new Date().toISOString() },
      {
        onSuccess: () => toast.success('Payout generated.'),
        onError: (error) => toast.error(apiMessage(error, 'Could not generate the payout.')),
        onSettled: () => setPendingId(null),
      }
    );
  };

  return (
    <section className="flex flex-col gap-space-md">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-m font-semibold">Payouts due</h2>
        <div className="flex items-center gap-2">
          <label htmlFor="due-filter" className="text-s text-muted-foreground">
            Show
          </label>
          <select
            id="due-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-m border border-border bg-background px-2 py-1 text-s"
          >
            {FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <p role="status">Loading payouts due…</p>}
      {isError && <p role="alert">Could not load payouts due.</p>}
      {data && data.due.length === 0 && (
        <p className="text-s text-muted-foreground">No tutors are due for payment.</p>
      )}
      {data && data.due.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tutor</TableHead>
              <TableHead>Cycle started</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sessions</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.due.map((d) => (
              <TableRow key={d.tutorId}>
                <TableCell>{d.tutorName ?? d.tutorId}</TableCell>
                <TableCell>{date(d.cycleStart)}</TableCell>
                <TableCell>
                  {date(d.dueDate)} · {dueText(d)}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    status={d.status}
                    severity={d.status === 'OVERDUE' ? 'danger' : 'warning'}
                  />
                </TableCell>
                <TableCell>{d.sessionCount}</TableCell>
                <TableCell>{formatMoney(d.totalAmount)}</TableCell>
                <TableCell>
                  <Button
                    type="button"
                    size="sm"
                    disabled={pendingId === d.tutorId}
                    onClick={() => handleGenerate(d)}
                  >
                    Generate payout
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
