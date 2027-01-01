import '@/components/common/workspacePicker.css';
import { useSearchParams } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { faUserGroup } from '@fortawesome/free-solid-svg-icons';

import EmptyState from '@/components/common/EmptyState';
import { Label } from '@/components/ui/label';
import { useMyRelationships } from '@/hooks/useGuardianship';
import { useAuthStore } from '@/store/auth.store';

type Render = (studentId: string | undefined) => ReactNode;
interface StudentScopeProps {
  children: Render;
  studentId?: string;
  onStudentChange?: (studentId: string) => void;
}

// Student: render with no studentId (server resolves self). Parent: resolve an ACTIVE child first,
// so no gamification request fires until a studentId exists. Options come only from the caller's own relationships.
export default function StudentScope(props: StudentScopeProps) {
  const role = useAuthStore((s) => s.user?.role);
  if (role === 'PARENT') return <ParentScope {...props} />;
  return <>{props.children(undefined)}</>;
}

function ParentScope({ children, studentId, onStudentChange }: StudentScopeProps) {
  const { data, isLoading, isError, refetch } = useMyRelationships();
  const [picked, setPicked] = useState<string>();

  if (isLoading) return <p role="status">Loading…</p>;
  if (isError)
    return (
      <p role="alert" className="overview-panel">
        Could not load your linked students.{' '}
        <button className="underline" onClick={() => refetch()}>
          Try again
        </button>
      </p>
    );

  const active = (data?.relationships ?? []).filter((r) => r.status === 'ACTIVE');
  if (active.length === 0) {
    return (
      <EmptyState
        className="overview-panel dark:[&>div]:bg-transparent dark:[&>div]:text-primary"
        icon={faUserGroup}
        message="No linked students yet."
      />
    );
  }

  const requested = studentId ?? picked;
  const selected = active.find((r) => r.studentId === requested)?.studentId ?? active[0].studentId;

  return (
    <div className="flex flex-col gap-space-md">
      {active.length > 1 && (
        <div className="flex items-center gap-2">
          <Label htmlFor="student-select">Student</Label>
          <select
            id="student-select"
            value={studentId && studentId !== selected ? '' : selected}
            onChange={(e) => (onStudentChange ?? setPicked)(e.target.value)}
            className="workspace-picker h-11 min-w-0 max-w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground"
          >
            {studentId && studentId !== selected && (
              <option value="" disabled>
                Choose a student
              </option>
            )}
            {active.map((r, i) => (
              <option key={r.id} value={r.studentId}>
                {r.studentName || `Student ${i + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}
      {children(selected)}
    </div>
  );
}

/** Keep explicit child links scoped even if a stale bookmark names a revoked relationship. */
export function StudentRouteScope({ children }: { children: Render }) {
  const [params, setParams] = useSearchParams();
  const parent = useAuthStore((state) => state.user?.role === 'PARENT');
  const requested = parent ? params.get('studentId') || undefined : undefined;
  return (
    <StudentScope
      studentId={requested}
      onStudentChange={(id) =>
        setParams((previous) => {
          const next = new URLSearchParams(previous);
          next.set('studentId', id);
          return next;
        })
      }
    >
      {(id) =>
        requested && id !== requested ? (
          <p role="alert" className="overview-panel">
            This student is unavailable.{' '}
            <button className="underline" onClick={() => setParams({})}>
              Choose an active student
            </button>
          </p>
        ) : (
          children(id)
        )
      }
    </StudentScope>
  );
}
