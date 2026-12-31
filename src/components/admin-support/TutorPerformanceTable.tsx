import { useState } from 'react';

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
import { useTutorPerformance } from '@/hooks/useAdminReporting';

const LIMIT = 20;

const SORT_OPTIONS = [
  { value: 'uniqueStudentsTaught', label: 'Students taught' },
  { value: 'badgeCount', label: 'Badges' },
  { value: 'complaintCount', label: 'Complaints' },
];

export default function TutorPerformanceTable() {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('uniqueStudentsTaught');
  const { data, isLoading, isError, refetch } = useTutorPerformance({ page, limit: LIMIT, sortBy });

  const totalPages = data?.pagination?.totalPages ?? getTotalPages(data);

  return (
    <section className="report-panel space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Tutor performance</h2>
        <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium">
          Sort by
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="workspace-picker min-h-11 rounded-xl border bg-card px-3"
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
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Verification</TableHead>
                  <TableHead>Students taught</TableHead>
                  <TableHead>Active cohorts</TableHead>
                  <TableHead>Completed sessions</TableHead>
                  <TableHead>Tutor-caused misses</TableHead>
                  <TableHead>Badges</TableHead>
                  <TableHead>Complaints</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.tutors.map((t) => (
                  <TableRow key={t.tutorId}>
                    <TableCell data-label="Name" className="font-medium">
                      {t.fullName}
                    </TableCell>
                    <TableCell data-label="Verification">
                      <StatusBadge status={t.verificationStatus} />
                    </TableCell>
                    <TableCell data-label="Students taught">{t.uniqueStudentsTaught}</TableCell>
                    <TableCell data-label="Active cohorts">{t.activeCohortCount}</TableCell>
                    <TableCell data-label="Completed sessions">{t.completedSessionCount}</TableCell>
                    <TableCell data-label="Tutor-caused misses">{t.tutorCausedMissCount}</TableCell>
                    <TableCell data-label="Badges">{t.badgeCount}</TableCell>
                    <TableCell data-label="Complaints">{t.complaintCount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1">
            <Button
              variant="secondary"
              size="sm"
              className="min-h-11 rounded-xl border px-2 text-xs sm:px-4"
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
              className="min-h-11 rounded-xl border px-2 text-xs sm:px-4"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
