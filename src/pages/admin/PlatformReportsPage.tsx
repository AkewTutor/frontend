import { useState } from 'react';
import '@/components/common/workspacePicker.css';
import './reports.css';
import CardArtMotion from '@/components/common/CardArtMotion';
import { ChartColumn, Search } from 'lucide-react';
import ActivityHistoryTable from '@/components/admin-support/ActivityHistoryTable';
import PlatformStatsGrid from '@/components/admin-support/PlatformStatsGrid';
import TutorPerformanceTable from '@/components/admin-support/TutorPerformanceTable';
import { usePlatformHealth } from '@/hooks/useAdminReporting';

export default function PlatformReportsPage() {
  const [activity, setActivity] = useState(false);
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const { data: health, isLoading, isError, refetch } = usePlatformHealth();

  return (
    <div className="reports mx-auto max-w-[1200px] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Platform reports</h1>
        <label className="flex min-h-10 w-full items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary sm:w-80">
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search this report page"
            aria-label="Search this report page"
            className="w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
      </div>

      <section
        aria-label="Platform statistics"
        className="relative isolate overflow-hidden rounded-2xl bg-linear-to-r from-[#003b46] to-[#087579] p-5 sm:px-6 text-white"
      >
        <div className="mb-3 flex min-h-12 items-center justify-between gap-3 pr-9">
          <div>
            <h2 className="text-xl font-bold">Platform health</h2>
            <p className="mt-1 text-sm text-[#c0efeb]">Updates every minute</p>
          </div>
          <CardArtMotion top>
            <div
              aria-hidden="true"
              className="relative mr-2 grid size-12 shrink-0 place-items-center rounded-full bg-white/10 sm:size-12"
            >
              <div className="card-orbit absolute -inset-2 rounded-full border border-dashed border-white/40">
                <span className="absolute top-0 left-1/2 size-2 rounded-full bg-[#ff907c]" />
              </div>
              <ChartColumn className="card-spark text-[#a4f3dd]" size={28} />
            </div>
          </CardArtMotion>
        </div>
        {isLoading && <p className="text-sm">Loading statistics…</p>}
        {isError && (
          <p role="alert" className="text-sm">
            Could not load platform statistics.{' '}
            <button className="min-h-11 px-3 underline" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
        {health && <PlatformStatsGrid health={health} />}
      </section>

      <div
        role="group"
        aria-label="Report view"
        className="flex w-fit gap-1 rounded-xl border bg-card p-1"
      >
        {['Tutors', 'Activity'].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={activity === (i === 1)}
            onClick={() => {
              setActivity(i === 1);
              setQuery('');
            }}
            className="min-h-10 rounded-lg px-5 text-sm font-semibold text-muted-foreground hover:bg-muted aria-pressed:bg-[#087578] aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={activity}>
        <TutorPerformanceTable search={search} />
      </div>
      <div hidden={!activity}>
        <ActivityHistoryTable search={search} />
      </div>
    </div>
  );
}
