import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PromotionManagementPage from '@/pages/admin/PromotionManagementPage';
import { formatMoney } from '@/lib/money';
import type { AdminPromotion } from '@/types';

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  create: { mutate: vi.fn(), isPending: false },
  update: { mutate: vi.fn(), isPending: false },
}));

vi.mock('@/hooks/usePromotions', () => ({
  useAdminPromotions: () => mocks.list(),
  useCreatePromotion: () => mocks.create,
  useUpdatePromotion: () => mocks.update,
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const percent: AdminPromotion = {
  id: 'promo-percent',
  isActive: true,
  validFrom: '2026-09-01T00:00:00Z',
  code: 'BACKTOSCHOOL2026',
  discountType: 'PERCENT',
  discountValue: '10.00',
  validTo: '2026-09-30T23:59:59Z',
};
const fixed: AdminPromotion = {
  id: 'promo-fixed',
  isActive: true,
  validFrom: '2026-09-01T00:00:00Z',
  code: 'FLAT50',
  discountType: 'FIXED_ETB',
  discountValue: '50.00',
  validTo: '2026-09-30T23:59:59Z',
};

function setup(promotions: AdminPromotion[]) {
  mocks.list.mockReturnValue({ data: { promotions }, isLoading: false, isError: false });
  render(<PromotionManagementPage />);
}

describe('PromotionManagementPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists active codes with their discount', () => {
    setup([percent, fixed]);
    expect(screen.getByText('BACKTOSCHOOL2026')).toBeInTheDocument();
    expect(screen.getByText(/10\.00% off/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${formatMoney('50.00')} off`))).toBeInTheDocument();
  });

  it('shows the empty state when there are none', () => {
    setup([]);
    expect(screen.getByText('No promotions yet.')).toBeInTheDocument();
  });

  it('creates a promotion through the form', () => {
    setup([]);
    fireEvent.click(screen.getByRole('button', { name: 'New promotion' }));
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: 'NEW10' } });
    fireEvent.change(screen.getByLabelText('Discount value'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Valid from'), {
      target: { value: '2026-10-01T00:00' },
    });
    fireEvent.change(screen.getByLabelText('Valid to'), { target: { value: '2026-10-31T00:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create promotion' }));
    expect(mocks.create.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'NEW10', discountType: 'PERCENT', discountValue: '10' }),
      expect.any(Object)
    );
  });

  it('shows an error when promotions cannot load', () => {
    mocks.list.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<PromotionManagementPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load promotions.');
  });

  it('deactivates a promotion by ID and keeps inactive codes visible', () => {
    setup([percent, { ...fixed, isActive: false }]);
    expect(screen.getByText(/Inactive/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Deactivate FLAT50' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Deactivate BACKTOSCHOOL2026' }));
    expect(mocks.update.mutate).toHaveBeenCalledWith(
      { id: percent.id, isActive: false },
      expect.any(Object)
    );
  });

  it('reactivates inactive codes that have an end date in the future', () => {
    setup([{ ...fixed, isActive: false, validTo: '2099-01-01T00:00:00Z' }]);
    fireEvent.click(screen.getByRole('button', { name: 'Reactivate FLAT50' }));
    expect(mocks.update.mutate).toHaveBeenCalledWith(
      { id: fixed.id, isActive: true },
      expect.any(Object)
    );
  });

  it('asks the admin to extend the end date before reactivating an expired code', () => {
    setup([
      {
        ...fixed,
        isActive: false,
        validFrom: '2020-01-01T00:00:00Z',
        validTo: '2020-02-01T00:00:00Z',
      },
    ]);
    expect(screen.getByRole('button', { name: 'Reactivate FLAT50' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Edit end date for FLAT50' })).toBeEnabled();
    expect(screen.getByText('Extend the end date to reactivate this code.')).toBeInTheDocument();
  });

  it('rejects an invalid end date and saves a valid one', () => {
    setup([percent]);
    fireEvent.click(screen.getByRole('button', { name: 'Edit end date for BACKTOSCHOOL2026' }));
    fireEvent.change(screen.getByLabelText('Valid to'), { target: { value: '2026-08-01T10:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save end date' }));
    expect(screen.getByRole('alert')).toHaveTextContent('End date must be after start date.');
    expect(mocks.update.mutate).not.toHaveBeenCalled();

    const date = '2026-10-05T10:00';
    fireEvent.change(screen.getByLabelText('Valid to'), { target: { value: date } });
    fireEvent.click(screen.getByRole('button', { name: 'Save end date' }));
    expect(mocks.update.mutate).toHaveBeenCalledWith(
      { id: percent.id, validTo: new Date(date).toISOString() },
      expect.any(Object)
    );
  });
});
