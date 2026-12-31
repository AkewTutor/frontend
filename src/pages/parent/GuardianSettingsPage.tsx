import {
  HeartHandshake,
  Users,
  Unlink,
  Mail,
  Info,
  Send,
  UserRoundPlus,
  RefreshCw,
} from 'lucide-react';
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
  const [filter, setFilter] = useState('All');
  const shown = relationships.filter((r) => filter === 'All' || r.status === filter.toUpperCase());
  return (
    <section className="rounded-2xl border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Users size={21} className="text-primary" />
          Student links
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {relationships.length > 0 && (
            <select
              aria-label="Filter student links"
              className="min-h-11 rounded-xl border bg-card px-3 text-sm font-medium text-foreground cursor-pointer hover:bg-muted"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Active">Active links</option>
              <option value="Invited">Pending invites</option>
              <option value="Revoked">Revoked links</option>
            </select>
          )}
          <Link
            to={ROUTES.PARENT_ADD_STUDENT}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087578] px-4 text-sm font-semibold text-white hover:bg-[#00575b]"
          >
            <UserRoundPlus size={17} />
            Add a student
          </Link>
        </div>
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
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 dark:bg-rose-400/10 dark:text-rose-300 dark:hover:bg-rose-400/20 motion-safe:transition-colors disabled:opacity-50"
                    >
                      <Unlink size={16} aria-hidden="true" /> Revoke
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
      <section className="rounded-2xl border bg-card p-5 sm:p-6">
        <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <Label htmlFor="guardianContact">Guardian email or phone</Label>
            <div className="relative">
              <Mail size={18} className="absolute top-4 left-4 text-muted-foreground" />
              <Input
                placeholder="Enter email or phone"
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
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold bg-[#ff8975] text-[#003b46] enabled:hover:bg-[#ff9f8d] disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed motion-safe:transition-colors"
            disabled={!contact.trim() || invite.isPending}
          >
            {invite.isPending ? 'Sending...' : 'Send invite'}
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </section>
      {relationships.length > 0 && (
        <section className="rounded-2xl border bg-card">
          <h2 className="p-5 text-lg font-bold">Guardian links</h2>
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
          {hasLink && (
            <p className="flex items-start gap-2 border-t p-5 text-sm text-muted-foreground">
              <Info size={17} className="mt-0.5 shrink-0 text-primary" />
              You already have a guardian link.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
