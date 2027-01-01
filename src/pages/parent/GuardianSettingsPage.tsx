import '@/components/common/workspacePicker.css';
import CardArtMotion from '@/components/common/CardArtMotion';
import {
  HeartHandshake,
  Ellipsis,
  ListFilter,
  X,
  Phone,
  LoaderCircle,
  Unlink,
  Mail,
  Send,
  UserRoundPlus,
  RefreshCw,
} from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { useRef, useState } from 'react';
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
        <CardArtMotion>
          <div
            aria-hidden="true"
            className="relative mr-1 grid size-16 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 sm:mr-8 sm:size-24"
          >
            <div className="guardian-halo absolute inset-0 rounded-full border border-[#99efdc] opacity-0" />
            <div className="card-orbit absolute -inset-4 rounded-full border border-dashed border-white/25">
              <span className="absolute left-1/2 top-0 size-2 -translate-y-1/2 rounded-full bg-[#99efdc]" />
              <span className="absolute left-1/2 bottom-0 size-1.5 translate-y-1/2 rounded-full bg-[#ffad96]" />
            </div>

            <HeartHandshake className="guardian-heart size-3/5 -rotate-6 text-[#ffad96]" />
          </div>
        </CardArtMotion>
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

function StudentActions({
  student,
  busy,
  onRevoke,
}: {
  student: ParentStudentRelationship;
  busy: boolean;
  onRevoke: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = student.studentName || 'this student';
  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            ref={trigger}
            disabled={busy}
            aria-label={'More options for ' + name}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground data-[state=open]:bg-muted motion-safe:transition-colors"
          >
            <Ellipsis size={22} />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={12}
          className="z-50 min-w-44 rounded-xl border bg-card p-1 shadow-lg"
        >
          <DropdownMenu.Item
            onSelect={() => setConfirming(true)}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-rose-700 outline-none data-highlighted:bg-rose-50 dark:text-rose-300 dark:data-highlighted:bg-rose-400/10"
          >
            <Unlink size={16} aria-hidden="true" /> Revoke link
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent
          className="guardian-confirm"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke student link?</AlertDialogTitle>
            <AlertDialogDescription>
              You will no longer be linked to{' '}
              <strong className="inline-block max-w-full [overflow-wrap:anywhere]">{name}</strong>.
              This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={onRevoke}>
              Confirm revoke
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function ParentMode({ relationships }: { relationships: ParentStudentRelationship[] }) {
  const resend = useResendInvite();
  const accept = useAcceptInvite();
  const revoke = useRevokeRelationship();
  const [filter, setFilter] = useState('All');
  const shown = relationships.filter((r) => filter === 'All' || r.status === filter.toUpperCase());
  const busy = resend.isPending || accept.isPending || revoke.isPending;
  const hasMultipleStatuses = relationships.some((r) => r.status !== relationships[0].status);
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold tracking-tight">Your students</h2>
        <div className="flex flex-wrap items-center gap-3">
          {(hasMultipleStatuses || filter !== 'All') && (
            <div className="relative flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-muted-foreground hover:bg-muted focus-within:ring-2 focus-within:ring-primary">
              <ListFilter aria-hidden="true" size={18} />
              <span aria-hidden="true" className={filter === 'All' ? 'hidden sm:inline' : ''}>
                {filter === 'All' ? 'Filter' : filter}
              </span>
              <select
                aria-label="Filter student links"
                className="workspace-picker absolute inset-0 size-full cursor-pointer opacity-0"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                <option value="Active">Active links</option>
                <option value="Invited">Pending invites</option>
                <option value="Revoked">Revoked links</option>
              </select>
            </div>
          )}
          <Link
            to={ROUTES.PARENT_ADD_STUDENT}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--dashboard-link)] hover:underline"
          >
            <UserRoundPlus size={17} /> Add a student
          </Link>
        </div>
      </div>
      {!shown.length && relationships.length ? (
        <p
          role="status"
          className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground"
        >
          No {filter.toLowerCase()} links.
        </p>
      ) : relationships.length === 0 ? (
        <p
          role="status"
          className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground"
        >
          No students linked yet.
        </p>
      ) : (
        <ul className="guardian-list divide-y rounded-2xl border bg-card px-4 shadow-sm sm:px-6">
          {shown.map((r) => (
            <li key={r.id} className="guardian-row">
              <GuardianInviteStatusCard
                relationship={r}
                parent
                busy={busy}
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
              {r.status !== 'REVOKED' && (
                <StudentActions
                  student={r}
                  busy={busy}
                  onRevoke={() =>
                    revoke.mutate(r.id, {
                      onSuccess: () => toast.success('Student link revoked.'),
                      onError: () => toast.error('Could not revoke the link. Please try again.'),
                    })
                  }
                />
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
  const [expanded, setExpanded] = useState(false);
  const showForm = expanded || !relationships.length;
  const hasActive = relationships.some((r) => r.status === 'ACTIVE');
  const hasResendable = relationships.some(
    (r) => r.status === 'INVITED' && r.relationshipType === 'OPTIONAL_GUARDIAN'
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inviteContact = contact.trim();
    if (invite.isPending) return;
    if (!inviteContact) {
      setContact('');
      toast.error('Enter an email address or phone number.');
      return;
    }
    invite.mutate(
      { inviteContact },
      {
        onSuccess: () => {
          setContact('');
          setExpanded(false);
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
    <section className="space-y-3">
      {relationships.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight">Your guardians</h2>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="guardian-invitation"
            disabled={invite.isPending}
            onClick={() => setExpanded(!expanded)}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--dashboard-link)] hover:underline"
          >
            {expanded ? (
              <>
                <X size={17} /> Cancel
              </>
            ) : (
              <>
                <UserRoundPlus size={17} /> New invite
              </>
            )}
          </button>
        </div>
      )}
      <div id="guardian-invitation" hidden={!showForm}>
        {showForm && (
          <form
            onSubmit={onSubmit}
            className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2"
          >
            <Label htmlFor="guardianContact" className="text-base font-bold">
              Guardian email or phone
            </Label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                {/^\+?\d/.test(contact.trim()) ? (
                  <Phone size={18} className="absolute top-4 left-4 text-muted-foreground" />
                ) : (
                  <Mail size={18} className="absolute top-4 left-4 text-muted-foreground" />
                )}
                <Input
                  placeholder="name@example.com"
                  id="guardianContact"
                  className="h-12 pl-11 rounded-xl border-border bg-muted/40 text-foreground focus-visible:ring-2 focus-visible:ring-primary/25 placeholder:text-sm"
                  required
                  autoFocus={expanded}
                  autoCapitalize="none"
                  disabled={invite.isPending}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold bg-[#087578] text-white enabled:hover:bg-[#00575b] dark:bg-[#66dcd8] dark:text-[#003b46] dark:enabled:hover:bg-[#9cebe5] disabled:cursor-not-allowed motion-safe:transition-colors"
                disabled={invite.isPending}
              >
                {invite.isPending ? (
                  <>
                    <LoaderCircle className="motion-safe:animate-spin" size={16} />
                    Sending...
                  </>
                ) : (
                  <>
                    Send invite{' '}
                    <Send
                      className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                      size={16}
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </div>
            {(hasActive || hasResendable) && (
              <p className="mt-3 text-sm text-muted-foreground">
                {hasResendable
                  ? 'Already invited this person? Use Resend below.'
                  : 'You already have a guardian link.'}
              </p>
            )}
          </form>
        )}
      </div>
      {relationships.length > 0 && (
        <ul className="guardian-list divide-y rounded-2xl border bg-card px-4 shadow-sm sm:px-6">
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
    </section>
  );
}
