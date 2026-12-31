import { Mail, Info, Users, Send, UserRoundPlus, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import GuardianInviteStatusCard from '@/components/accounts/GuardianInviteStatusCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import './guardianSettings.css';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/constants';
import {
  useAcceptInvite,
  useInviteGuardian,
  useMyRelationships,
  useResendInvite,
  useRevokeRelationship,
} from '@/hooks/useGuardianship';
import { useAuthStore } from '@/store/auth.store';
import type { ParentStudentRelationship } from '@/types';

const statusOf = (error: unknown) => (error as { response?: { status?: number } }).response?.status;

export default function GuardianSettingsPage() {
  const role = useAuthStore((s) => s.user?.role);
  const { data, isLoading, isError, refetch } = useMyRelationships();

  const student = role === 'STUDENT';
  return (
    <div className="mx-auto max-w-[900px] space-y-5 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {student ? 'Invite a guardian' : 'Guardian settings'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {student
              ? 'Manage who can follow your learning.'
              : 'Manage your linked students and invitations.'}
          </p>
        </div>
        {!student && (
          <Link
            to={ROUTES.PARENT_ADD_STUDENT}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087578] px-4 text-sm font-semibold text-white hover:bg-[#00575b]"
          >
            <UserRoundPlus size={17} />
            Add a student
          </Link>
        )}
      </header>
      {isLoading ? (
        <div role="status" className="h-36 rounded-2xl bg-muted motion-safe:animate-pulse">
          <span className="sr-only">Loading guardian settings</span>
        </div>
      ) : isError || !data ? (
        <div className="overview-panel text-center">
          <p role="alert">We couldn&apos;t load your guardian settings.</p>
          <button
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border px-4"
            onClick={() => refetch()}
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : student ? (
        <StudentMode relationships={data.relationships} />
      ) : (
        <ParentMode relationships={data.relationships} />
      )}
    </div>
  );
}

function ParentMode({ relationships }: { relationships: ParentStudentRelationship[] }) {
  const resend = useResendInvite();
  const accept = useAcceptInvite();
  const revoke = useRevokeRelationship();
  const [filter, setFilter] = useState('All');
  const shown = relationships.filter((r) => filter === 'All' || r.status === filter.toUpperCase());
  return (
    <section className="rounded-2xl border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Users size={21} className="text-primary" />
          Student links
        </h2>
        {relationships.length > 0 && (
          <div
            role="group"
            aria-label="Filter student links"
            className="flex w-full rounded-xl bg-muted p-1 sm:w-auto"
          >
            {['All', 'Active', 'Invited', 'Revoked'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className="min-h-10 flex-1 rounded-lg px-1 text-xs font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm sm:flex-auto sm:px-4 sm:text-sm motion-safe:transition-colors"
              >
                {key +
                  ' ' +
                  (key === 'All'
                    ? relationships.length
                    : relationships.filter((r) => r.status === key.toUpperCase()).length)}
              </button>
            ))}
          </div>
        )}
      </div>
      {!shown.length && relationships.length ? (
        <p role="status" className="border-t p-8 text-center text-sm text-muted-foreground">
          No {filter.toLowerCase()} links.
        </p>
      ) : relationships.length === 0 ? (
        <p
          role="status"
          className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground"
        >
          No students linked yet.
        </p>
      ) : (
        <ul className="divide-y border-t">
          {shown.map((r) => (
            <li key={r.id} className="guardian-row">
              <div className="contents">
                <GuardianInviteStatusCard
                  relationship={r}
                  parent
                  busy={resend.isPending || accept.isPending || revoke.isPending}
                  // For optional-guardian invites this parent is the invitee: accept (or revoke to decline); the student resends.
                  onAccept={
                    r.relationshipType === 'OPTIONAL_GUARDIAN'
                      ? () =>
                          accept.mutate(r.id, {
                            onSuccess: () => toast.success('Invite accepted.'),
                            onError: (error) =>
                              toast.error(
                                statusOf(error) === 409
                                  ? 'This invite was already activated or revoked.'
                                  : 'Could not accept the invite. Please try again.'
                              ),
                          })
                      : undefined
                  }
                  onResend={
                    r.relationshipType === 'OPTIONAL_GUARDIAN'
                      ? undefined
                      : () =>
                          resend.mutate(r.id, {
                            onSuccess: () => toast.success('Invite sent again.'),
                            onError: (error) =>
                              toast.error(
                                statusOf(error) === 409
                                  ? 'This student has already activated their account.'
                                  : 'Could not resend the invite. Please try again.'
                              ),
                          })
                  }
                />
              </div>
              {r.status !== 'REVOKED' && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      disabled={revoke.isPending || resend.isPending || accept.isPending}
                      className="min-h-11 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-800 dark:hover:bg-red-950 dark:hover:text-red-200"
                    >
                      Revoke
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="guardian-confirm">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Revoke this relationship?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This removes the link with {r.studentName || 'this student'}. You can&apos;t
                        undo this here.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() =>
                          revoke.mutate(r.id, {
                            onSuccess: () => toast.success('Relationship revoked.'),
                            onError: () => toast.error('Could not revoke. Please try again.'),
                          })
                        }
                      >
                        Confirm revoke
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
function StudentMode({ relationships }: { relationships: ParentStudentRelationship[] }) {
  const invite = useInviteGuardian();
  const resend = useResendInvite();
  const [contact, setContact] = useState('');
  const hasLink = relationships.some((r) => r.status === 'INVITED' || r.status === 'ACTIVE');

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inviteContact = contact.trim();
    if (!inviteContact || invite.isPending) return;
    invite.mutate(
      { inviteContact },
      {
        onSuccess: () => {
          setContact('');
          toast.success('Invite sent.');
        },
        onError: (error) =>
          toast.error(
            statusOf(error) === 403
              ? 'Only Grade 6–12 students can invite a guardian.'
              : 'Could not send the invite. Please try again.'
          ),
      }
    );
  };

  return (
    <div className="space-y-6">
      <section className="grid overflow-hidden rounded-2xl border bg-card sm:grid-cols-[3fr_2fr]">
        <div className="p-5 sm:p-8">
          <h2 className="text-xl font-bold">Guardian invitation</h2>
          <p className="mt-2 mb-6 text-sm leading-relaxed text-muted-foreground">
            Students in grades 6 to 12 can send an invitation by email or phone.
          </p>
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="guardianContact">Guardian email or phone</Label>
              <div className="relative">
                <Mail size={18} className="absolute top-4 left-4 text-muted-foreground" />
                <Input
                  placeholder="Email address or phone number"
                  id="guardianContact"
                  className="h-12 pl-11 rounded-xl border-border bg-card text-foreground"
                  required
                  autoCapitalize="none"
                  disabled={invite.isPending}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-11 rounded-xl bg-[#087578] px-5 text-sm text-white hover:bg-[#00575b] sm:self-start font-semibold"
              disabled={!contact.trim() || invite.isPending}
            >
              <Send size={16} />
              {invite.isPending ? 'Sending...' : 'Send invite'}
            </button>
          </form>
        </div>
        <div className="guardian-art" aria-hidden="true">
          <svg viewBox="0 0 300 250" fill="none">
            <circle cx="150" cy="130" r="108" stroke="#ffffff30" strokeDasharray="4 7" />
            <circle cx="150" cy="130" r="88" fill="#ffffff0e" />
            <path
              d="M44 62h20m-10-10v20m190 92h18m-9-9v18"
              stroke="#ffc278"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <g transform="rotate(-8 150 130)">
              <path d="M68 110 139 48q11-10 22 0l71 62v85H68Z" fill="#e95f49" />
              <rect
                className="guardian-note"
                x="86"
                y="55"
                width="128"
                height="128"
                rx="13"
                fill="#f4fffc"
              />
              <path d="M150 112c-55-32-15-56 0-35 15-21 55 3 0 35" fill="#ff806c" />
              <path
                d="M117 123h66m-54 10h42"
                stroke="#94cfc9"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path d="M68 110l82 53 82-53v86q0 12-12 12H80q-12 0-12-12Z" fill="#ffab95" />
              <path d="m70 202 71-56q9-7 18 0l71 56q-3 6-10 6H80q-8 0-10-6" fill="#ff8672" />
            </g>
            <circle cx="224" cy="68" r="24" fill="#9aebd3" />
            <path
              d="m214 68 7 7 14-15"
              stroke="#00494e"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </section>
      {relationships.length > 0 && (
        <section className="rounded-2xl border bg-card">
          <h2 className="p-5 text-lg font-bold">Guardian links</h2>
          {relationships.length > 0 && (
            <ul className="divide-y border-t">
              {relationships.map((r) => (
                <li key={r.id} className="guardian-row">
                  <GuardianInviteStatusCard
                    relationship={r}
                    busy={resend.isPending}
                    onResend={
                      r.relationshipType === 'OPTIONAL_GUARDIAN'
                        ? () =>
                            resend.mutate(r.id, {
                              onSuccess: () => toast.success('Invite sent again.'),
                              onError: (error) =>
                                toast.error(
                                  statusOf(error) === 409
                                    ? 'This invite was already activated or revoked.'
                                    : 'Could not resend the invite. Please try again.'
                                ),
                            })
                        : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          )}

          {hasLink && (
            <p className="flex items-start gap-2 border-t p-5 text-sm text-muted-foreground">
              <Info size={17} className="mt-0.5 shrink-0 text-primary" />
              You already have a guardian link. Check its status before sending another invite.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
