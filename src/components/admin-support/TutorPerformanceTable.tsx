import { useRef, useState } from 'react';
import {
  Award,
  BadgeCheck,
  CalendarCheck2,
  CircleAlert,
  ClockAlert,
  GraduationCap,
  Users,
} from 'lucide-react';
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
import type { TutorGroupBand, TutorPerformancePage } from '@/types';
import ReportDonut from './ReportDonut';
import CardArtMotion from '@/components/common/CardArtMotion';

const LIMIT = 20;
const metrics = [
  {
    key: 'uniqueStudentsTaught',
    label: 'Enrolled students',
    icon: GraduationCap,
    color: '#109892',
  },
  { key: 'activeCohortCount', label: 'Active groups', icon: Users, color: '#5486EB' },
  {
    key: 'completedSessionCount',
    label: 'Completed sessions',
    icon: CalendarCheck2,
    color: '#109892',
  },
  { key: 'tutorCausedMissCount', label: 'Tutor-caused misses', icon: ClockAlert, color: '#e69243' },
  { key: 'badgeCount', label: 'Badges', icon: Award, color: '#9775DB' },
  { key: 'complaintCount', label: 'Linked complaints', icon: CircleAlert, color: '#ef7460' },
] as const;

const bands = {
  multiple: { label: '2 or more active groups', color: '#109892' },
  one: { label: '1 active group', color: '#9775DB' },
  none: { label: 'No active groups', color: '#F8816B' },
};
const bandKeys = Object.keys(bands) as TutorGroupBand[];

function TutorOverview({
  summary,
  selected,
  onSelect,
}: {
  summary: NonNullable<TutorPerformancePage['summary']>;
  selected: TutorGroupBand | '';
  onSelect: (value: TutorGroupBand | '') => void;
}) {
  const stats = [
    { label: 'Active groups', count: summary.activeGroups, icon: Users, color: '#9eeadf' },
    {
      label: 'Completed sessions',
      count: summary.completedSessions,
      icon: CalendarCheck2,
      color: '#a3dafa',
    },
    {
      label: 'Tutor-caused misses',
      count: summary.tutorMisses,
      icon: ClockAlert,
      color: '#ffab95',
    },
    { label: 'Badges earned', count: summary.badges, icon: Award, color: '#d3c4ff' },
  ];
  return (
    <div className="report-overview">
      <section className="rounded-2xl border bg-card p-4 sm:p-5">
        <h2 className="text-lg font-bold">Tutors by active groups</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Select a slice or category to see the tutors.
        </p>
        <ReportDonut
          keys={bandKeys}
          labels={bands}
          counts={summary.byGroups}
          selected={selected}
          onSelect={onSelect}
          noun="tutors"
        />
      </section>
      <section className="relative flex flex-col rounded-2xl bg-linear-to-br from-[#003b46] to-[#08686b] p-5 text-white">
        <div className="flex items-center gap-3 pr-5">
          <h2 className="text-lg font-bold">Teaching overview</h2>
          <CardArtMotion top>
            <span aria-hidden className="card-spark size-2 rounded-full bg-[#ff967e]" />
          </CardArtMotion>
        </div>
        <p className="mb-3 text-xs text-[#c0efeb]">Current groups and all-time teaching totals</p>
        <dl className="tutor-summary grid flex-1 grid-cols-2">
          {stats.map(({ label, count, icon: Icon, color }) => (
            <div key={label} className="flex flex-col-reverse justify-center gap-1">
              <dt className="text-xs text-[#d7f7f4]">{label}</dt>
              <dd className="flex items-center gap-2 text-2xl font-bold tabular-nums">
                <Icon aria-hidden size={20} color={color} />
                {count.toLocaleString()}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

export default function TutorPerformanceTable({
  search = '',
  clearSearch,
}: {
  search?: string;
  clearSearch?: () => void;
}) {
  const report = useRef<HTMLElement>(null);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('uniqueStudentsTaught');
  const [groups, setGroups] = useState<TutorGroupBand | ''>('');
  const { data, isLoading, isPlaceholderData, isError, refetch } = useTutorPerformance({
    page,
    limit: LIMIT,
    sortBy,
    ...(groups && { groups }),
  });
  const totalPages = data?.pagination?.totalPages ?? getTotalPages(data);
  const rows =
    data?.tutors.filter((row) =>
      (row.fullName + ' ' + row.verificationStatus).toLowerCase().includes(search)
    ) ?? [];
  const summary = data?.summary;
  const count = data?.total ?? data?.pagination?.total;
  function choose(value: TutorGroupBand | '') {
    setGroups(value);
    setPage(1);
    clearSearch?.();
    if (
      value &&
      report.current &&
      report.current.getBoundingClientRect().top > window.innerHeight - 230
    ) {
      report.current.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
    }
  }
  return (
    <>
      {summary && Object.values(summary.byGroups).some(Boolean) && (
        <TutorOverview summary={summary} selected={groups} onSelect={choose} />
      )}
      <section
        ref={report}
        className="tutor-report scroll-mt-20 space-y-4 rounded-2xl border bg-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Tutor performance</h2>
            <p aria-live="polite" className="text-xs text-muted-foreground">
              {groups ? bands[groups].label : 'All verified tutors'}
              {count !== undefined && !isPlaceholderData
                ? ' · ' + count.toLocaleString() + (count === 1 ? ' result' : ' results')
                : ''}
            </p>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            {groups && (
              <button
                type="button"
                className="text-sm font-semibold text-primary"
                onClick={() => choose('')}
              >
                Clear filter
              </button>
            )}
            <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium">
              Sort by
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="workspace-picker min-h-9 max-w-full rounded-xl border bg-card px-3"
              >
                {metrics.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {(isLoading || isPlaceholderData) && (
          <p role="status" className="text-sm text-muted-foreground">
            Loading tutors…
          </p>
        )}
        {isError && (
          <p role="alert" className="text-sm text-destructive">
            Could not load tutor performance.{' '}
            <button className="min-h-11 px-2 text-primary underline" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
        {data && !isPlaceholderData && (
          <>
            {!rows.length ? (
              <p className="py-4 text-sm text-muted-foreground" role="status">
                {data.tutors.length
                  ? 'No matching tutors on this page.'
                  : groups
                    ? 'No tutors in this category.'
                    : 'No tutors to show yet.'}
              </p>
            ) : (
              <>
                <Table className="tutor-list">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tutor</TableHead>
                      {metrics.map(({ key, label, icon: Icon, color }) => (
                        <TableHead key={key} aria-sort={sortBy === key ? 'descending' : undefined}>
                          <Icon className="mx-auto mb-1" size={16} color={color} />
                          {label}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((t) => (
                      <TableRow key={t.tutorId}>
                        <TableCell>
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden
                              className="tutor-avatar grid size-9 shrink-0 place-items-center rounded-full font-bold"
                            >
                              {t.fullName[0].toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <span className="block font-bold [overflow-wrap:anywhere]">
                                {t.fullName}
                              </span>
                              <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                {t.verificationStatus === 'VERIFIED' && (
                                  <BadgeCheck size={14} className="text-primary" />
                                )}
                                {t.verificationStatus[0] +
                                  t.verificationStatus.slice(1).toLowerCase()}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        {metrics.map(({ key, label }) => (
                          <TableCell key={key} data-sorted={sortBy === key}>
                            <span className="metric-label">{label}</span>
                            <span
                              className={
                                'tabular-nums ' + (t[key] ? 'font-bold' : 'text-muted-foreground')
                              }
                            >
                              {t[key].toLocaleString()}
                            </span>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <p className="text-xs text-muted-foreground">
                  Linked complaints include all reports about a tutor’s groups or sessions,
                  regardless of outcome.
                </p>
              </>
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
    </>
  );
}
