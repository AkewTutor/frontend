import StatusBadge from '@/components/common/StatusBadge';
import type { NextPaymentDueItem } from '@/types';

export function dueMessage(item: NextPaymentDueItem): string {
  switch (item.status) {
    case 'PAUSED':
      return 'Your classes are paused until you pay.';
    case 'OVERDUE':
      return `Payment is ${-item.daysLeft} day(s) overdue.`;
    case 'DUE_TODAY':
      return 'Payment is due today.';
    case 'DUE_SOON':
      return `Payment is due in ${item.daysLeft} day(s).`;
    default:
      return `Next payment in ${item.daysLeft} days.`;
  }
}

const date = (iso: string) => new Date(iso).toLocaleDateString();

export default function NextPaymentDue({ items }: { items: NextPaymentDueItem[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2" aria-label="Next payments">
      {items.map((item) => (
        <li
          key={item.cohortMembershipId}
          className="flex flex-wrap items-center justify-between gap-2 rounded-m border border-border p-3"
        >
          <div className="flex flex-col">
            <span className="text-m font-semibold">
              {item.format.replace(/_/g, ' ').toLowerCase()}
            </span>
            <span className="text-s text-muted-foreground">
              Next payment: {date(item.nextPaymentDate)}
            </span>
            <span className="text-s">{dueMessage(item)}</span>
          </div>
          {item.status !== 'OK' && (
            <StatusBadge
              status={item.status}
              severity={item.status === 'DUE_SOON' ? 'warning' : 'danger'}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
