import { UserRound, ShieldCheck } from 'lucide-react';
import StatusBadge from '@/components/common/StatusBadge';
import type { ParentStudentRelationship } from '@/types';

interface GuardianInviteStatusCardProps {
  relationship: ParentStudentRelationship;
  parent?: boolean;
  busy?: boolean;
  onResend?: () => void;
  onAccept?: () => void;
}

export default function GuardianInviteStatusCard({
  relationship: r,
  parent,
  busy,
  onAccept,
  onResend,
}: GuardianInviteStatusCardProps) {
  const Icon = parent ? UserRound : ShieldCheck;
  const title = parent
    ? r.studentName || 'Student'
    : r.relationshipType === 'OPTIONAL_GUARDIAN'
      ? 'Optional guardian'
      : 'Guardian';
  return (
    <div className="contents">
      <div className="guardian-identity flex min-w-0 items-center gap-3">
        {parent && r.studentName ? (
          <span aria-hidden="true" className="guardian-avatar">
            {r.studentName
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </span>
        ) : (
          <Icon className="shrink-0 text-primary" size={22} />
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold [overflow-wrap:anywhere]">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Link created{' '}
            <time dateTime={r.createdAt}>
              {new Date(r.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </time>
          </p>
        </div>
      </div>
      <StatusBadge
        status={r.status}
        className={
          'guardian-state rounded-full px-3 py-1 text-xs ' +
          (r.status === 'ACTIVE'
            ? 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200'
            : r.status === 'INVITED'
              ? 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
              : 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200')
        }
      />
      {r.status === 'INVITED' && (onAccept || onResend) && (
        <button
          type="button"
          disabled={busy}
          className={
            'min-h-11 rounded-xl px-4 text-sm font-semibold disabled:opacity-50 ' +
            (onAccept
              ? 'bg-[#087578] text-white hover:bg-[#00575b]'
              : 'border text-primary hover:bg-muted')
          }
          onClick={onAccept ?? onResend}
        >
          {onAccept ? 'Accept' : 'Resend'}
        </button>
      )}
    </div>
  );
}
