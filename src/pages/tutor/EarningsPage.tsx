import Decimal from 'decimal.js';
import { useState } from 'react';

import EmptyState from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMyEarnings } from '@/hooks/useEarnings';
import { formatMoney } from '@/lib/money';
import type { TutorEarning } from '@/types';

type SortKey = 'newest' | 'oldest' | 'highest';

const FORMAT_LABEL: Record<string, string> = {
  ONE_TO_ONE: '1-to-1',
  ONE_TO_THREE: '1-to-3',
  ONE_TO_FIVE: '1-to-5',
};

const date = (iso: string) => new Date(iso).toLocaleDateString();
const utcDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { timeZone: 'UTC' });
const classDate = (e: TutorEarning) => e.session?.scheduledStart ?? e.createdAt;

export default function EarningsPage() {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortKey>('newest');
  const { data, isLoading, isError } = useMyEarnings(page);

  if (isLoading)
    return (
      <p role="status" className="p-6">
        Loading earnings…
      </p>
    );
  if (isError || !data || !Array.isArray(data.earnings)) {
    return (
      <p role="alert" className="p-6">
        Could not load earnings.
      </p>
    );
  }

  const { upcomingPayout } = data;
  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
  const rows = [...data.earnings].sort((a, b) => {
    if (sort === 'highest') return new Decimal(b.amount).comparedTo(a.amount);
    const diff = new Date(classDate(a)).getTime() - new Date(classDate(b)).getTime();
    return sort === 'oldest' ? diff : -diff;
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-space-md p-6">
      <h1 className="text-l font-bold">Earnings</h1>

      <div className="grid gap-space-md sm:grid-cols-2">
        {upcomingPayout && (
          <Card>
            <CardContent className="flex flex-col gap-1 p-4">
              <p className="text-s text-muted-foreground">Upcoming payout</p>
              <p className="text-l font-bold">{formatMoney(upcomingPayout.estimatedTotal)}</p>
              <p className="text-s text-muted-foreground">
                Period {utcDate(upcomingPayout.periodStart)} – {utcDate(upcomingPayout.periodEnd)} ·
                expected {utcDate(upcomingPayout.expectedDate)}
              </p>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardContent className="flex flex-col gap-1 p-4">
            <p className="text-s text-muted-foreground">Sessions earned</p>
            <p className="text-l font-bold">{data.total}</p>
            <p className="text-s text-muted-foreground">Across all your classes</p>
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-space-md">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-m font-semibold">Sessions</h2>
          <div className="flex items-center gap-2">
            <label htmlFor="earnings-sort" className="text-s text-muted-foreground">
              Sort by
            </label>
            <select
              id="earnings-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-m border border-border bg-background px-2 py-1 text-s"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest amount</option>
            </select>
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState message="No earnings yet." />
        ) : (
          <ul className="flex flex-col gap-2">
            {rows.map((earning) => {
              const reduced = earning.rateType !== 'FULL';
              const format = earning.session?.cohort?.format;
              return (
                <li
                  key={`${earning.sessionId}-${earning.createdAt}`}
                  className="flex items-center justify-between gap-3 rounded-m border border-border p-3"
                >
                  <div className="flex flex-col">
                    <span className="text-m font-semibold">{formatMoney(earning.amount)}</span>
                    <span className="text-s text-muted-foreground">
                      {date(classDate(earning))}
                      {format ? ` · ${FORMAT_LABEL[format] ?? format}` : ''}
                    </span>
                  </div>
                  <Badge variant={reduced ? 'warning' : 'default'}>
                    {reduced ? 'Reduced rate (make-up)' : 'Full rate'}
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}

        {data.earnings.length > 0 && (
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-s text-muted-foreground">
              Page {data.page} of {totalPages}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
