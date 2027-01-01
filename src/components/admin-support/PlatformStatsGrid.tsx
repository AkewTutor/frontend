import { ArrowUpRight, CircleAlert, Clock3, Video, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import type { PlatformHealth } from '@/types';

export default function PlatformStatsGrid({ health }: { health: PlatformHealth }) {
  const stats = [
    {
      label: 'Open complaints',
      value: health.openDisputes,
      to: ROUTES.ADMIN_DISPUTES + '?status=OPEN',
      icon: CircleAlert,
    },
    {
      label: 'Overdue approvals',
      value: health.overdueMatchApprovals,
      to: ROUTES.ADMIN_MATCHING_QUEUE,
      icon: Clock3,
    },
    {
      label: 'Escalated recordings',
      value: health.recordingComplianceEscalations,
      to: ROUTES.ADMIN_RECORDING_COMPLIANCE,
      icon: Video,
    },
    {
      label: 'Pending payouts',
      value: health.pendingPayoutBatches,
      to: ROUTES.ADMIN_PAYOUTS,
      icon: Wallet,
    },
  ];

  return (
    <>
      <ul className="divide-y divide-white/15">
        {stats.map(({ label, value, to, icon: Icon }) => (
          <li key={label}>
            <Link
              to={to}
              className="group -mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm hover:bg-white/10"
            >
              <Icon size={17} className="shrink-0 text-[#9eeadf]" />
              <span>{label}</span>
              <strong className="ml-auto text-base tabular-nums">{value}</strong>
              <ArrowUpRight size={16} className="opacity-70 group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[#c0efeb]">
        Last updated {new Date(health.generatedAt).toLocaleString()}
      </p>
    </>
  );
}
