import { usePlatformHealth } from '@/hooks/useAdminReporting';
import CardArtMotion from '@/components/common/CardArtMotion';
import PlatformStatsGrid from './PlatformStatsGrid';

export default function AttentionPanel() {
  const { data: health, isLoading, isError, refetch } = usePlatformHealth();
  return (
    <section className="relative flex flex-col justify-between rounded-2xl bg-linear-to-br from-[#003b46] to-[#08686b] p-5 text-white">
      <div className="mb-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold">Needs attention</h2>
          <CardArtMotion top>
            <span aria-hidden className="card-spark size-2 rounded-full bg-[#ff967e]" />
          </CardArtMotion>
        </div>
        <p className="text-xs text-[#c0efeb]">Current queues · Updated every minute</p>
      </div>
      {isLoading && <p>Loading statistics…</p>}
      {isError && (
        <p role="alert">
          Could not load platform statistics.{' '}
          <button className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}
      {health && <PlatformStatsGrid health={health} />}
    </section>
  );
}
