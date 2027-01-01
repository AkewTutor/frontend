import { UserRound, ShieldCheck, Check, RotateCw } from 'lucide-react';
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
      ? 'Guardian you invited'
      : 'Guardian';
  const ActionIcon = onAccept ? Check : RotateCw;
  return (
    <div className="contents">
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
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
          <Icon className="shrink-0 text-[var(--dashboard-link)] sm:mx-2" size={26} />
        )}
        <div className="min-w-0">
          <p className="text-[15px] font-bold leading-snug [overflow-wrap:anywhere]">{title}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <StatusBadge
              status={r.status}
              className={
                'inline-flex gap-1.5 bg-transparent p-0 text-xs font-semibold before:size-1.5 before:rounded-full before:bg-current ' +
                (r.status === 'ACTIVE'
                  ? 'text-teal-700 dark:text-teal-300'
                  : r.status === 'INVITED'
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-muted-foreground')
              }
            />
            <span aria-hidden="true">&middot;</span>
            <time dateTime={r.createdAt}>
              <span className="sr-only">Created </span>
              {new Date(r.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </time>
          </div>
        </div>
      </div>
      {r.status === 'INVITED' && (onAccept || onResend) && (
        <button
          type="button"
          disabled={busy}
          className={
            'guardian-response inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold disabled:opacity-50 motion-safe:transition-colors ' +
            (onAccept
              ? 'bg-[#087578] text-white hover:bg-[#00575b]'
              : 'border text-[var(--dashboard-link)] hover:bg-muted')
          }
          onClick={onAccept ?? onResend}
        >
          <ActionIcon size={16} aria-hidden="true" /> {onAccept ? 'Accept' : 'Resend'}
        </button>
      )}
    </div>
  );
}
