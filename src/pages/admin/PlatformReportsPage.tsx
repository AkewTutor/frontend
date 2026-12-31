import '@/components/common/workspacePicker.css';
import './reports.css';
import CardArtMotion from '@/components/common/CardArtMotion';
import { ChartColumn } from 'lucide-react';
import ActivityHistoryTable from '@/components/admin-support/ActivityHistoryTable';
import PlatformStatsGrid from '@/components/admin-support/PlatformStatsGrid';
import TutorPerformanceTable from '@/components/admin-support/TutorPerformanceTable';
import { usePlatformHealth } from '@/hooks/useAdminReporting';

export default function PlatformReportsPage() {
  const { data: health, isLoading, isError, refetch } = usePlatformHealth();

  return (
    <div className="reports mx-auto max-w-[1200px] space-y-5">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Platform reports</h1>

      <section
        aria-label="Platform statistics"
        className="relative isolate overflow-hidden rounded-2xl bg-linear-to-r from-[#003b46] to-[#087579] p-4 sm:p-6 text-white"
      >
        <div className="mb-5 flex min-h-16 items-center justify-between gap-3 pr-9">
          <div>
            <h2 className="text-xl font-bold">Platform health</h2>
            <p className="mt-1 text-sm text-[#c0efeb]">Updates every minute</p>
          </div>
          <CardArtMotion top>
            <div
              aria-hidden="true"
              className="relative mr-2 grid size-12 shrink-0 place-items-center rounded-full bg-white/10 sm:size-16"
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

      <TutorPerformanceTable />
      <ActivityHistoryTable />
    </div>
  );
}
