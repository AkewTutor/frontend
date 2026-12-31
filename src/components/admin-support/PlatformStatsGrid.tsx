import type { PlatformHealth } from '@/types';

interface PlatformStatsGridProps {
  health: PlatformHealth;
}

export default function PlatformStatsGrid({ health }: PlatformStatsGridProps) {
  const stats = [
    { label: 'Open disputes', value: health.openDisputes },
    { label: 'Overdue match approvals', value: health.overdueMatchApprovals },
    { label: 'Recording compliance escalations', value: health.recordingComplianceEscalations },
    { label: 'Pending payout batches', value: health.pendingPayoutBatches },
  ];

  const peak = Math.max(1, ...stats.map((stat) => stat.value));
  const colors = ['#ff9885', '#ffc779', '#a9edf0', '#bfb5ff'];
  return (
    <div>
      <ul className="grid gap-2">
        {stats.map(({ label, value }, index) => (
          <li
            key={label}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[15rem_1fr_3rem]"
          >
            <span className="text-xs sm:text-sm">{label}</span>
            <span
              className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-white/15 sm:col-span-1 sm:col-start-2 sm:row-start-1"
              aria-hidden="true"
            >
              <span
                className="block h-full rounded-full motion-safe:transition-[width] motion-safe:duration-700"
                style={{ width: (100 * value) / peak + '%', backgroundColor: colors[index] }}
              />
            </span>
            <strong className="text-right text-sm tabular-nums">{value}</strong>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[#c0efeb]">
        Last updated {new Date(health.generatedAt).toLocaleString()}
      </p>
    </div>
  );
}
