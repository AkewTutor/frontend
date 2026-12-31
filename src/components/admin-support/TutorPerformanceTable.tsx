import { useState } from 'react';

import EmptyState from '@/components/common/EmptyState';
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
import { useTutorPerformance } from '@/hooks/useAdminReporting';

const LIMIT = 20;

const SORT_OPTIONS = [
  { value: 'uniqueStudentsTaught', label: 'Enrolled students' },
  { value: 'badgeCount', label: 'Badges' },
  { value: 'complaintCount', label: 'Linked complaints' },
];

export default function TutorPerformanceTable({ search = '' }: { search?: string }) {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('uniqueStudentsTaught');
  const { data, isLoading, isError, refetch } = useTutorPerformance({ page, limit: LIMIT, sortBy });

  const totalPages = data?.pagination?.totalPages ?? getTotalPages(data);

  const rows =
    data?.tutors.filter((row) =>
      (row.fullName + ' ' + row.verificationStatus).toLowerCase().includes(search)
    ) ?? [];
  return (
    <section className="report-panel space-y-2 rounded-2xl border bg-card p-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Tutor performance</h2>
          <p className="text-xs text-muted-foreground">
            Verified tutors · All time. Complaints include all reports linked to a tutor’s groups or
            sessions.
          </p>
        </div>
        <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium">
          Sort by
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="workspace-picker min-h-9 rounded-xl border bg-card px-3"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading && (
        <p role="status" className="text-s text-muted-foreground">
          Loading tutors…
        </p>
      )}
      {isError && (
        <p role="alert" className="text-s text-destructive">
          Could not load tutor performance.{' '}
          <button className="min-h-11 px-2 text-primary underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      {data && data.tutors.length === 0 && <EmptyState message="No tutors to show yet." />}

      {data && data.tutors.length > 0 && (
        <>
          {rows.length === 0 ? (
            <p role="status" className="py-4 text-sm text-muted-foreground">
              No matching tutors on this page.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tutor</TableHead>

                    <TableHead>Enrolled students</TableHead>

                    <TableHead>Completed sessions</TableHead>
                    <TableHead>Linked complaints</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((t) => (
                    <TableRow key={t.tutorId}>
                      <TableCell data-label="Name" className="font-medium">
                        <span className="block font-semibold">{t.fullName}</span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {t.verificationStatus.charAt(0) +
                            t.verificationStatus.slice(1).toLowerCase().replaceAll('_', ' ')}
                        </span>
                      </TableCell>
                      <TableCell data-label="Enrolled students">{t.uniqueStudentsTaught}</TableCell>
                      <TableCell data-label="Completed sessions">
                        {t.completedSessionCount}
                      </TableCell>
                      <TableCell data-label="Linked complaints">{t.complaintCount}</TableCell>
                      <TableCell data-label="Details">
                        <details>
                          <summary className="cursor-pointer font-semibold text-primary">
                            More
                          </summary>
                          <div className="mt-2 space-y-1 text-xs">
                            <div>Active cohorts: {t.activeCohortCount}</div>
                            <div>Tutor-caused misses: {t.tutorCausedMissCount}</div>
                            <div>Badges: {t.badgeCount}</div>
                          </div>
                        </details>
                      </TableCell>
                    </TableRow>
                  ))}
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
