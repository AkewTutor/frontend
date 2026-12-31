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

  return (
    <div className="flex flex-col gap-2">
      <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <li
            key={label}
            className="flex flex-col-reverse justify-end gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-xs text-[#def7f5]">{label}</p>
            <p className="text-xl font-bold tabular-nums">{value}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[#def7f5]">
        Last updated {new Date(health.generatedAt).toLocaleString()}
      </p>
    </div>
  );
}
