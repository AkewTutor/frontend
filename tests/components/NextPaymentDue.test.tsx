import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import NextPaymentDue, { dueMessage } from '@/components/payments/NextPaymentDue';
import type { NextPaymentDueItem } from '@/types';

const item = (over: Partial<NextPaymentDueItem>): NextPaymentDueItem => ({
  cohortMembershipId: 'm1',
  format: 'ONE_TO_ONE',
  nextPaymentDate: '2026-12-20T00:00:00Z',
  daysLeft: 10,
  status: 'OK',
  ...over,
});

describe('NextPaymentDue', () => {
  it('words each status', () => {
    expect(dueMessage(item({ daysLeft: 2, status: 'DUE_SOON' }))).toBe(
      'Payment is due in 2 day(s).'
    );
    expect(dueMessage(item({ daysLeft: 0, status: 'DUE_TODAY' }))).toBe('Payment is due today.');
    expect(dueMessage(item({ daysLeft: -2, status: 'OVERDUE' }))).toBe(
      'Payment is 2 day(s) overdue.'
    );
  });

  it('shows the next payment date and a badge only when a warning applies', () => {
    const { rerender } = render(<NextPaymentDue items={[item({})]} />);
    expect(screen.getByText(/Next payment:/)).toBeInTheDocument();
    expect(screen.queryByText('Due soon')).not.toBeInTheDocument();
    rerender(<NextPaymentDue items={[item({ daysLeft: 1, status: 'DUE_SOON' })]} />);
    expect(screen.getByText('Due soon')).toBeInTheDocument();
  });
});
