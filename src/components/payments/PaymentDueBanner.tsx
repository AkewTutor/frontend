import { studentPath } from '@/lib/studentPath';
import { Link } from 'react-router-dom';

import { dueMessage } from '@/components/payments/NextPaymentDue';
import { ROUTES } from '@/constants';
import { useNextPaymentDue } from '@/hooks/useNextPaymentDue';

export default function PaymentDueBanner({ studentId }: { studentId?: string }) {
  const { data } = useNextPaymentDue(studentId);
  const items = (data?.items ?? []).filter((i) => i.status !== 'OK');
  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 p-4 pb-0">
      {items.map((i) => (
        <p
          key={i.cohortMembershipId}
          role="alert"
          className={
            i.status === 'DUE_SOON'
              ? 'rounded-m border border-amber-300 bg-amber-50 p-3 text-s text-amber-900'
              : 'rounded-m border border-red-300 bg-red-50 p-3 text-s text-red-800'
          }
        >
          {dueMessage(i)}{' '}
          <Link to={studentPath(ROUTES.PAYMENTS, studentId)} className="font-semibold underline">
            Go to payments
          </Link>
        </p>
      ))}
    </div>
  );
}
