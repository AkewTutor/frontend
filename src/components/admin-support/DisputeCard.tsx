import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { generatePath, Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import type { DisputeDetail, ResolveDisputeInput } from '@/hooks/useAdminDisputes';
import type { ResolutionAction } from '@/types';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export type DisputeResolutionBody = Omit<ResolveDisputeInput, 'complaintId'>;

export interface DisputeCardProps {
  complaint: DisputeDetail;
  reporterName?: string | null;
  onResolve: (body: DisputeResolutionBody) => void;
  isSubmitting?: boolean;
}

type FormStatus = ResolveDisputeInput['status'];

const STATUS_OPTIONS: { value: FormStatus; label: string }[] = [
  { value: 'UNDER_REVIEW', label: 'Under review' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'DISMISSED', label: 'Dismissed' },
];

const ACTION_OPTIONS: { value: ResolutionAction; label: string }[] = [
  { value: 'NO_ACTION', label: 'No action' },
  { value: 'WARNING_ISSUED', label: 'Warning issued' },
  { value: 'REFUND_ISSUED', label: 'Refund issued' },
  { value: 'TUTOR_SUSPENDED', label: 'Tutor suspended' },
];

const humanize = (value: string) => value[0] + value.slice(1).replaceAll('_', ' ').toLowerCase();
const FIELD_CLASS = 'w-full text-sm disabled:cursor-not-allowed disabled:opacity-60';

export default function DisputeCard({
  complaint,
  reporterName,
  onResolve,
  isSubmitting = false,
}: DisputeCardProps) {
  const uid = useId();
  const [preview, setPreview] = useState(false);
  const [status, setStatus] = useState<FormStatus>('UNDER_REVIEW');
  const [action, setAction] = useState<ResolutionAction | ''>('');
  const [membershipId, setMembershipId] = useState('');
  const [notes, setNotes] = useState('');
  const [reporterMessage, setReporterMessage] = useState('');

  const previewHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (preview) previewHeading.current?.focus();
  }, [preview]);

  const isClosed = complaint.status === 'RESOLVED' || complaint.status === 'DISMISSED';
  const candidates = complaint.candidateMemberships ?? [];

  // UX guards only. The backend enforces the same rules and stays the source of truth (8-8).
  const canSuspend = Boolean(complaint.relatedCohortId || complaint.relatedSessionId);
  const canRefund = candidates.some((m) => m.refundPreviewAmount !== null);
  const selectedMembership = candidates.find((m) => m.id === membershipId);

  const onStatusChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value as FormStatus;
    setStatus(next);
    if (next !== 'RESOLVED') {
      setAction('');
      setMembershipId('');
    }
  };

  const onActionChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setAction(e.target.value as ResolutionAction | '');
    setMembershipId('');
  };

  const needsAction = status === 'RESOLVED' && action === '';
  const needsMembership =
    action === 'REFUND_ISSUED' && selectedMembership?.refundPreviewAmount == null;
  const canSubmit = !isSubmitting && notes.trim() !== '' && !needsAction && !needsMembership;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setPreview(true);
  };
  function confirmUpdate() {
    if (!preview || !canSubmit) return;

    // The refund amount is always server-computed (H4 fix): only the membership id is sent.
    const body: DisputeResolutionBody = {
      status,
      resolutionNotes: notes.trim(),
      ...(reporterMessage.trim() ? { reporterMessage: reporterMessage.trim() } : {}),
      ...(status === 'RESOLVED' && action !== '' ? { resolutionAction: action } : {}),
      ...(action === 'REFUND_ISSUED' ? { affectedCohortMembershipId: membershipId } : {}),
    };
    onResolve(body);
  }

  return (
    <article className="space-y-4 text-sm">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-bold">{humanize(complaint.category)}</h3>
          <StatusBadge className="case-status" status={complaint.status} />
        </div>
        <p className="mt-2">
          Reported by <strong>{reporterName || humanize(complaint.reporterRole)}</strong>{' '}
          {reporterName && '(' + humanize(complaint.reporterRole) + ')'}
        </p>
        <time className="case-meta" dateTime={complaint.createdAt}>
          {new Date(complaint.createdAt).toLocaleString()}
        </time>
      </header>
      <p className="rounded-xl bg-muted p-4 leading-relaxed whitespace-pre-wrap">
        {complaint.description}
      </p>
      <ul className="space-y-2 text-xs text-muted-foreground empty:hidden">
        {complaint.relatedThreadId && (
          <li>
            <Link
              className="underline"
              to={generatePath(ROUTES.ADMIN_MESSAGE_THREAD, {
                threadId: complaint.relatedThreadId,
              })}
            >
              Review message thread
            </Link>
          </li>
        )}
        {complaint.relatedSessionId && (
          <li>
            <Link
              className="underline"
              to={`${ROUTES.ADMIN_SESSION_MISSES}?sessionId=${encodeURIComponent(complaint.relatedSessionId)}`}
            >
              Record a miss
            </Link>
          </li>
        )}
        {complaint.relatedCohortId && <li>Cohort: {complaint.relatedCohortId}</li>}
        {complaint.relatedPaymentId && (
          <li>
            Payment: {complaint.relatedPaymentId} (
            <Link className="underline" to={ROUTES.ADMIN_REFUNDS}>
              view refunds
            </Link>
            )
          </li>
        )}
      </ul>

      {isClosed ? (
        <section aria-label="Resolution outcome" className="space-y-3 border-t pt-4">
          <h3 className="font-bold text-base">Outcome</h3>
          <p>
            {complaint.resolutionAction
              ? humanize(complaint.resolutionAction)
              : humanize(complaint.status)}
          </p>
          {complaint.resolvedAt && (
            <p className="case-meta">Closed {new Date(complaint.resolvedAt).toLocaleString()}</p>
          )}
          {complaint.resolutionNotes && (
            <div>
              <h4 className="font-semibold">Resolution notes</h4>
              <p className="whitespace-pre-wrap">{complaint.resolutionNotes}</p>
            </div>
          )}
          {complaint.reporterMessage && (
            <div>
              <h4 className="font-semibold">Message to reporter</h4>
              <p className="whitespace-pre-wrap">{complaint.reporterMessage}</p>
            </div>
          )}
          {complaint.resolutionAction === 'TUTOR_SUSPENDED' && (
            <p>
              <Link className="underline" to={ROUTES.ADMIN_PEOPLE}>
                Open People to reactivate this tutor
              </Link>
            </p>
          )}
        </section>
      ) : preview ? (
        <section className="space-y-3 border-t pt-4" aria-label="Confirm update">
          <h3 ref={previewHeading} tabIndex={-1} className="scroll-mt-20 text-base font-bold">
            Review update
          </h3>
          <div className="space-y-2 rounded-xl bg-muted p-4">
            <p>
              <strong>New status</strong> · {humanize(status)}
            </p>
            {action && (
              <p>
                <strong>Action</strong> · {humanize(action)}
              </p>
            )}
            {action === 'TUTOR_SUSPENDED' && (
              <p>This suspends the linked tutor. Active classes may need reassignment.</p>
            )}
            {action === 'WARNING_ISSUED' && (
              <p>The tutor will receive your resolution notes in the warning.</p>
            )}
            {action === 'REFUND_ISSUED' && (
              <p>
                Refund for {selectedMembership?.studentDisplayName} · ETB{' '}
                {selectedMembership?.refundPreviewAmount}. The server recalculates the amount on
                confirmation.
              </p>
            )}
            <h4 className="font-semibold">Resolution notes</h4>
            <p className="whitespace-pre-wrap">{notes.trim()}</p>
            <p>
              The reporter will receive a status update
              {reporterMessage.trim() ? ' with this message.' : '.'}
            </p>
            {reporterMessage.trim() && (
              <p className="whitespace-pre-wrap">{reporterMessage.trim()}</p>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="rounded-xl"
              disabled={isSubmitting}
              onClick={() => setPreview(false)}
            >
              Edit
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-xl"
              loading={isSubmitting}
              disabled={!canSubmit}
              onClick={confirmUpdate}
            >
              Confirm update
            </Button>
          </div>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border-t pt-4"
          aria-label="Resolve dispute"
        >
          <h3 className="text-base font-bold">Update complaint</h3>
          {complaint.resolutionNotes && (
            <p className="text-sm">
              <strong>Latest note</strong> · {complaint.resolutionNotes}
            </p>
          )}
          <div className="space-y-1">
            <Label htmlFor={`${uid}-status`}>Status</Label>
            <select
              id={`${uid}-status`}
              className={'workspace-picker ' + FIELD_CLASS}
              value={status}
              onChange={onStatusChange}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {status === 'RESOLVED' && (
            <div className="space-y-1">
              <Label htmlFor={`${uid}-action`}>Resolution action</Label>
              <select
                id={`${uid}-action`}
                className={'workspace-picker ' + FIELD_CLASS}
                value={action}
                onChange={onActionChange}
                disabled={status !== 'RESOLVED'}
              >
                <option value="">Select an action</option>
                {ACTION_OPTIONS.filter(
                  (o) =>
                    canSuspend || (o.value !== 'TUTOR_SUSPENDED' && o.value !== 'WARNING_ISSUED')
                ).map((o) => (
                  <option
                    key={o.value}
                    value={o.value}
                    disabled={o.value === 'REFUND_ISSUED' && !canRefund}
                  >
                    {o.label}
                  </option>
                ))}
              </select>
              {!canRefund && (
                <p className="text-xs text-muted-foreground">
                  {candidates.length === 0
                    ? 'Refund unavailable: no student membership could be identified for this complaint.'
                    : 'Refund unavailable: no linked student has a paid billing cycle with sessions left to refund.'}
                </p>
              )}
              {!canSuspend && (
                <p className="text-xs text-muted-foreground">
                  Suspension unavailable: this complaint is not linked to a cohort or session with
                  an identifiable tutor.
                </p>
              )}
            </div>
          )}

          {action === 'REFUND_ISSUED' && (
            <div className="space-y-1">
              <Label htmlFor={`${uid}-membership`}>Affected student</Label>
              <select
                id={`${uid}-membership`}
                className={'workspace-picker ' + FIELD_CLASS}
                value={membershipId}
                onChange={(e) => setMembershipId(e.target.value)}
              >
                <option value="">Select a student</option>
                {candidates.map((m) => (
                  <option key={m.id} value={m.id} disabled={m.refundPreviewAmount === null}>
                    {m.studentDisplayName}
                    {m.refundPreviewAmount === null
                      ? m.hasActivePaidCycle
                        ? ' (nothing left to refund)'
                        : ' (no paid billing cycle)'
                      : ''}
                  </option>
                ))}
              </select>
              {selectedMembership?.refundPreviewAmount != null && (
                <p data-testid="refund-preview" className="text-sm">
                  Estimated refund · ETB {selectedMembership.refundPreviewAmount}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor={`${uid}-notes`}>Resolution notes</Label>
            {action === 'WARNING_ISSUED' && (
              <p role="alert" className="text-sm font-semibold">
                The tutor will receive these notes in the warning.
              </p>
            )}
            <textarea
              id={`${uid}-notes`}
              className={FIELD_CLASS}
              rows={3}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor={`${uid}-message`}>Message to the reporter (optional)</Label>
            <textarea
              id={`${uid}-message`}
              className={FIELD_CLASS}
              rows={2}
              maxLength={1000}
              value={reporterMessage}
              onChange={(e) => setReporterMessage(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              The reporter receives this message with the status update.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">Resolution notes are required.</span>
            <Button type="submit" size="sm" className="rounded-xl" disabled={!canSubmit}>
              Review update
            </Button>
          </div>
        </form>
      )}
    </article>
  );
}
