import { HeartHandshake, Send, UserRoundPlus, RefreshCw } from 'lucide-react';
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
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {student ? 'Invite a guardian' : 'Guardian settings'}
      </h1>
      <section className="relative isolate flex min-h-36 items-center justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#003b46] to-[#087579] p-5 text-white sm:px-8">
        <div className="max-w-md">
          <h2 className="text-xl font-bold sm:text-2xl">
            {student ? 'Guardian access' : 'Family connections'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#d1f1ef]">
            {student
              ? 'Students in grades 6 to 12 can invite a guardian by email or phone.'
              : 'Manage student links, review invitations and see who is connected to your account.'}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="relative mr-1 grid size-16 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 sm:mr-8 sm:size-24"
        >
          <div className="absolute -inset-4 rounded-full border border-dashed border-white/25" />
          <HeartHandshake className="size-3/5 -rotate-6 text-[#ffad96] motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-700" />
        </div>
      </section>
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

  return (
    <div className="overview-panel space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Student links</h2>
        <Link
          to={ROUTES.PARENT_ADD_STUDENT}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087578] px-4 text-sm font-semibold text-white hover:bg-[#00575b]"
        >
          <UserRoundPlus size={17} />
          Add a student
        </Link>
      </div>
      {relationships.length === 0 ? (
        <p
          role="status"
          className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground"
        >
          No students linked yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {relationships.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
              <div className="min-w-0 flex-1 basis-64">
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
                      className="min-h-11 rounded-xl border border-red-300/60 bg-transparent px-3 text-sm text-[#b53c2a] hover:bg-red-50 dark:text-[#ffa397] dark:hover:bg-red-950"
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
    </div>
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
    <div className="overview-panel space-y-4">
      <h2 className="text-lg font-extrabold">Guardian invitation</h2>
      {relationships.length > 0 && (
        <ul className="flex flex-col gap-3">
          {relationships.map((r) => (
            <li key={r.id} className="rounded-xl border p-4">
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
        <p className="text-sm text-muted-foreground">
          You already have a guardian link. Check its status above before sending another invite.
        </p>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="guardianContact">Guardian email or phone</Label>
          <Input
            id="guardianContact"
            className="h-12 rounded-xl border-border bg-card text-foreground"
            required
            autoCapitalize="none"
            disabled={invite.isPending}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-11 rounded-xl bg-[#087578] px-5 text-sm text-white hover:bg-[#00575b] sm:self-start"
          disabled={!contact.trim() || invite.isPending}
        >
          <Send size={16} />
          {invite.isPending ? 'Sending...' : 'Send invite'}
        </button>
      </form>
    </div>
  );
}
