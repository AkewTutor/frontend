import { useId, useState } from 'react';
import { faCreditCard } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { studentPath } from '@/lib/studentPath';
import { StudentRouteScope } from '@/components/gamification/StudentScope';
import ChapaCheckoutButton from '@/components/payments/ChapaCheckoutButton';
import NextPaymentDue from '@/components/payments/NextPaymentDue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMyCohorts } from '@/hooks/useCohort';
import { useNextPaymentDue } from '@/hooks/useNextPaymentDue';
import { useMyPayments, usePaymentPreview } from '@/hooks/usePayments';
import { ROUTES } from '@/constants';
import { formatMoney } from '@/lib/money';

function LatestPayment({ studentId }: { studentId: string | undefined }) {
  // Never assume success from the redirect back: show what the server says.
  const { data } = useMyPayments(1, studentId);
  const latest = data?.payments?.[0];
  if (!latest) return null;
  return (
    <p className="flex items-center gap-2 text-s">
      Latest payment: {formatMoney(latest.amount)} <StatusBadge status={latest.status} />
    </p>
  );
}

function CheckoutCard({ membershipId, format }: { membershipId: string; format: string }) {
  const codeId = useId();
  const [code, setCode] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const preview = usePaymentPreview(membershipId, appliedCode);
  const pendingCode = code.trim();
  const codeChanged = pendingCode !== appliedCode;
  const quote = preview.data;
  const error = preview.error as { response?: { data?: { message?: string } } } | null;

  return (
    <li className="flex flex-col gap-3 rounded-m bg-white p-6 shadow-card">
      <p className="text-m font-semibold">{format.replace(/_/g, ' ').toLowerCase()}</p>
      {quote && (
        <div>
          <p className="text-s text-muted-foreground">{formatMoney(quote.hourlyRate)} per hour</p>
          <p className="text-s text-muted-foreground">
            Billing period: {quote.billingPeriodDays} days from checkout
          </p>
          <p className="text-s text-muted-foreground">
            {quote.sessionsBilled} sessions in this cycle
          </p>
        </div>
      )}
      <form
        className="flex max-w-sm flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (codeChanged) setAppliedCode(pendingCode);
          else void preview.refetch();
        }}
      >
        <Label htmlFor={codeId}>Promotion code (optional)</Label>
        <div className="flex gap-2">
          <Input
            id={codeId}
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              if (!event.target.value.trim()) setAppliedCode('');
            }}
          />
          <Button
            type="submit"
            size="sm"
            variant="outline"
            disabled={preview.isFetching || !pendingCode}
          >
            Apply
          </Button>
        </div>
      </form>
      {preview.isFetching && <p role="status">Checking total…</p>}
      {codeChanged && (
        <p className="text-s text-muted-foreground">Apply the code to update your total.</p>
      )}
      {!codeChanged && preview.isError && (
        <p role="alert">{error?.response?.data?.message ?? 'Could not check the payment total.'}</p>
      )}
      {quote && !codeChanged && !preview.isError && (
        <dl className="space-y-1 text-s">
          {appliedCode && (
            <>
              <div className="flex gap-2">
                <dt>Subtotal</dt>
                <dd>{formatMoney(quote.originalAmount)}</dd>
              </div>
              <div className="flex gap-2">
                <dt>Discount</dt>
                <dd>−{formatMoney(quote.discountAmount)}</dd>
              </div>
            </>
          )}
          <div className="flex gap-2 font-semibold">
            <dt>Total due</dt>
            <dd>{formatMoney(quote.amount)}</dd>
          </div>
        </dl>
      )}
      <ChapaCheckoutButton
        cohortMembershipId={membershipId}
        promotionCode={appliedCode}
        disabled={!quote || codeChanged || preview.isFetching || preview.isError}
      />
    </li>
  );
}

function PaymentContent({ studentId }: { studentId: string | undefined }) {
  const cohorts = useMyCohorts(studentId);
  const nextDue = useNextPaymentDue(studentId);

  if (cohorts.isLoading) return <p role="status">Loading…</p>;
  if (cohorts.isError) return <p role="alert">Could not load payment details.</p>;

  const pending = (cohorts.data?.cohorts ?? []).filter(
    (c) => c.membershipStatus === 'PENDING_PAYMENT'
  );
  const due = pending.filter((c) => c.status === 'PENDING_PAYMENT' || c.status === 'ACTIVE');
  const renewals = (nextDue.data?.items ?? []).filter((i) => i.status !== 'OK');
  const awaitingApproval = pending.some(
    (c) => c.status === 'PENDING_ADMIN_APPROVAL' || c.status === 'PENDING_APPROVAL'
  );

  return (
    <div className="flex flex-col gap-space-md">
      <LatestPayment studentId={studentId} />
      <NextPaymentDue items={nextDue.data?.items ?? []} />
      {due.length === 0 && renewals.length === 0 ? (
        <EmptyState
          icon={faCreditCard}
          message={
            awaitingApproval ? 'Your booking is awaiting approval.' : 'Nothing to pay right now.'
          }
        />
      ) : (
        <ul className="flex flex-col gap-space-md">
          {due.map((c) => (
            <CheckoutCard
              key={c.cohortMembershipId}
              membershipId={c.cohortMembershipId}
              format={c.format}
            />
          ))}
          {renewals.map((i) => (
            <CheckoutCard
              key={i.cohortMembershipId}
              membershipId={i.cohortMembershipId}
              format={i.format}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <StudentRouteScope>
      {(studentId) => (
        <div className="mx-auto flex max-w-4xl flex-col gap-space-md p-6">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-l font-bold">Payment</h1>
            <Link
              to={studentPath(ROUTES.PAYMENT_HISTORY, studentId)}
              className="text-s font-medium underline"
            >
              Payment history
            </Link>
          </div>
          <PaymentContent key={studentId ?? 'self'} studentId={studentId} />
        </div>
      )}
    </StudentRouteScope>
  );
}
