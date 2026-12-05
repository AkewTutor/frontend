import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PaymentPage from '@/pages/PaymentPage';
import { formatMoney } from '@/lib/money';
import { useAuthStore } from '@/store/auth.store';

vi.mock('@/hooks/useNextPaymentDue', () => ({
  useNextPaymentDue: () => ({ data: { items: [] } }),
}));

const mocks = vi.hoisted(() => ({
  cohorts: vi.fn(),
  preview: vi.fn(),
  payments: vi.fn(),
  mutate: vi.fn(),
}));

vi.mock('@/hooks/useCohort', () => ({ useMyCohorts: (id?: string) => mocks.cohorts(id) }));
vi.mock('@/hooks/usePayments', () => ({
  useMyPayments: () => mocks.payments(),
  usePaymentPreview: (id: string, code: string) => mocks.preview(id, code),
  useInitiatePayment: () => ({
    mutate: mocks.mutate,
    isPending: false,
    isSuccess: false,
    error: null,
  }),
}));

const ok = <T,>(data: T) => ({ data, isLoading: false, isError: false });
const cohort = (membership: string, status: string) => ({
  cohortId: 'c1',
  cohortMembershipId: membership,
  format: 'ONE_TO_ONE',
  status: 'PENDING_PAYMENT',
  targetGroupSize: 1,
  groupFormationWindowExpiresAt: null,
  membershipStatus: status,
});

function setup(cohorts: unknown[]) {
  useAuthStore.setState({ user: { id: 'u1', email: 'a@b.co', phone: null, role: 'STUDENT' } });
  mocks.cohorts.mockReturnValue(ok({ cohorts }));
  mocks.preview.mockImplementation((_id: string, code: string) => {
    if (code === 'EXPIRED') {
      return {
        isError: true,
        error: { response: { data: { message: 'Invalid or expired promotion code' } } },
      };
    }
    return ok({
      hourlyRate: '120.00',
      sessionsBilled: 8,
      originalAmount: '960.00',
      discountAmount: code === 'SAVE10' ? '96.00' : '0.00',
      amount: code === 'SAVE10' ? '864.00' : '960.00',
      billingPeriodDays: 28,
    });
  });
  mocks.payments.mockReturnValue(ok({ payments: [], page: 1, limit: 20, total: 0 }));
  render(
    <MemoryRouter>
      <PaymentPage />
    </MemoryRouter>
  );
}

describe('PaymentPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists only PENDING_PAYMENT cohorts with the price via formatMoney', () => {
    setup([cohort('m1', 'PENDING_PAYMENT'), cohort('m2', 'ACTIVE')]);
    expect(screen.getAllByRole('button', { name: /pay with chapa/i })).toHaveLength(1);
    expect(screen.getByText(`${formatMoney('120.00')} per hour`)).toBeInTheDocument();
    expect(screen.getByText('Billing period: 28 days from checkout')).toBeInTheDocument();
    expect(screen.getByText('8 sessions in this cycle')).toBeInTheDocument();
    expect(screen.getByText(formatMoney('960.00'))).toBeInTheDocument();
  });

  it('initiates with cohortMembershipId and the promo code', () => {
    setup([cohort('m1', 'PENDING_PAYMENT')]);
    fireEvent.change(screen.getByLabelText(/promotion code/i), { target: { value: 'SAVE10' } });
    expect(screen.getByRole('button', { name: /pay with chapa/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByText(formatMoney('864.00'))).toBeInTheDocument();
    expect(screen.getByText(`−${formatMoney('96.00')}`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /pay with chapa/i }));
    expect(mocks.mutate).toHaveBeenCalledWith(
      { cohortMembershipId: 'm1', promotionCode: 'SAVE10' },
      expect.any(Object)
    );
  });

  it('blocks checkout for a rejected code and restores the base total when cleared', () => {
    setup([cohort('m1', 'PENDING_PAYMENT')]);
    const field = screen.getByLabelText(/promotion code/i);
    fireEvent.change(field, { target: { value: 'EXPIRED' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid or expired promotion code');
    expect(screen.getByRole('button', { name: /pay with chapa/i })).toBeDisabled();
    fireEvent.change(field, { target: { value: '' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(formatMoney('960.00'))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pay with chapa/i })).toBeEnabled();
  });

  it('shows the empty state when nothing is due', () => {
    setup([cohort('m2', 'ACTIVE')]);
    expect(screen.getByText('Nothing to pay right now.')).toBeInTheDocument();
  });

  it('waits for admin approval before showing checkout for the pending membership', () => {
    setup([{ ...cohort('m1', 'PENDING_PAYMENT'), status: 'PENDING_ADMIN_APPROVAL' }]);
    expect(screen.getByText('Your booking is awaiting approval.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay with chapa/i })).not.toBeInTheDocument();
    expect(mocks.preview).not.toHaveBeenCalled();
  });
});
