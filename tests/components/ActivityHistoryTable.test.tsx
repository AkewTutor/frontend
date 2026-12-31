import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ActivityHistoryTable from '@/components/admin-support/ActivityHistoryTable';
import { ROUTES } from '@/constants';

declare const process: { env: Record<string, string | undefined> };

const mocks = vi.hoisted(() => ({ useActivityHistory: vi.fn() }));
vi.mock('@/hooks/useAdminReporting', () => ({
  useActivityHistory: mocks.useActivityHistory,
  usePlatformHealth: () => ({}),
}));

const ev = (id: string, relatedEntityType: string, eventType = 'DISPUTE') => ({
  id,
  eventType,
  summary: `Summary ${id}`,
  relatedEntityType,
  relatedEntityId: `e-${id}`,
  occurredAt: '2026-10-05T21:30:00Z',
});

function ok(events = [ev('1', 'ComplaintReport')], totalPages = 5) {
  return {
    data: { events, page: 1, limit: 20, total: totalPages * 20 },
    isLoading: false,
    isError: false,
  };
}

function renderTable() {
  return render(
    <MemoryRouter>
      <ActivityHistoryTable />
    </MemoryRouter>
  );
}

const originalTz = process.env.TZ;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useActivityHistory.mockReturnValue(ok());
});

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe('ActivityHistoryTable', () => {
  it('initial call uses the defaults', () => {
    renderTable();

    expect(mocks.useActivityHistory).toHaveBeenLastCalledWith({
      page: 1,
      limit: 20,
      dateRange: '30d',
      eventType: undefined,
    });
  });

  it('changing dateRange or eventType resets page to 1', () => {
    renderTable();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(mocks.useActivityHistory).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 }));

    fireEvent.change(screen.getByLabelText('Date range'), { target: { value: '7d' } });
    expect(mocks.useActivityHistory).toHaveBeenLastCalledWith({
      page: 1,
      limit: 20,
      dateRange: '7d',
      eventType: undefined,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.change(screen.getByLabelText('Event type'), { target: { value: 'REFUND' } });
    expect(mocks.useActivityHistory).toHaveBeenLastCalledWith({
      page: 1,
      limit: 20,
      dateRange: '7d',
      eventType: 'REFUND',
    });
  });

  it('pagination changes only page', () => {
    renderTable();

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(mocks.useActivityHistory).toHaveBeenLastCalledWith({
      page: 2,
      limit: 20,
      dateRange: '30d',
      eventType: undefined,
    });
  });

  it('event type options are All plus the six types', () => {
    renderTable();

    const select = screen.getByLabelText('Event type') as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.value)).toEqual([
      '',
      'BOOKING',
      'PAYMENT',
      'DISPUTE',
      'TUTOR_VERIFICATION',
      'REFUND',
      'PAYOUT',
    ]);
  });

  it('shows occurredAt in the viewer local time zone', () => {
    process.env.TZ = 'Asia/Tokyo'; // 21:30Z -> 06:30 next day
    renderTable();

    expect(screen.getByText(/6:30/)).toBeInTheDocument();
    expect(screen.queryByText(/9:30/)).not.toBeInTheDocument();
  });

  it('filters from the full period breakdown and resets from the centre button', () => {
    const data = {
      ...ok().data,
      countsByType: {
        PAYMENT: 70,
        DISPUTE: 30,
        TUTOR_VERIFICATION: 0,
        BOOKING: 0,
        PAYOUT: 0,
        REFUND: 0,
      },
    };
    mocks.useActivityHistory.mockReturnValue({ ...ok(), data });
    renderTable();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByText(/Complaints/, { selector: 'title' }));
    expect(mocks.useActivityHistory).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, eventType: 'DISPUTE' })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Payments 70' }));
    expect(screen.getByLabelText('Event type')).toHaveValue('PAYMENT');
    fireEvent.click(screen.getByRole('button', { name: 'Show all events' }));
    expect(screen.getByLabelText('Event type')).toHaveValue('');
  });
  it('labels the reporter and lets an admin search by their displayed identity', () => {
    const result = ok();
    Object.assign(result.data.events[0], { personName: 'Hana M.' });
    mocks.useActivityHistory.mockReturnValue(result);
    render(
      <MemoryRouter>
        <ActivityHistoryTable search="hana" />
      </MemoryRouter>
    );
    expect(screen.getByText('Hana M.').parentElement).toHaveTextContent('Filed by Hana M.');
  });
  it('shows the category and current status without exposing complaint text', () => {
    const result = ok();
    Object.assign(result.data.events[0], {
      category: 'SESSION_ISSUE',
      currentStatus: 'UNDER_REVIEW',
    });
    mocks.useActivityHistory.mockReturnValue(result);
    renderTable();
    expect(screen.getByText('Session issue')).toBeVisible();
    expect(screen.getByText('Under review')).toBeVisible();
  });
  it('links only entity types that have an admin route', () => {
    mocks.useActivityHistory.mockReturnValue(
      ok([
        ev('1', 'ComplaintReport'),
        ev('2', 'TutorProfile', 'TUTOR_VERIFICATION'),
        ev('3', 'Refund', 'REFUND'),
        ev('4', 'Payout', 'PAYOUT'),
        ev('5', 'Payment', 'PAYMENT'),
        ev('6', 'SomethingNew', 'BOOKING'),
      ])
    );
    renderTable();

    const hrefOf = (id: string) =>
      screen.getByText(`#e-${id}`).closest('tr')!.querySelector('a')?.getAttribute('href');

    expect(hrefOf('1')).toBe(ROUTES.ADMIN_DISPUTES);
    expect(hrefOf('2')).toBe(ROUTES.ADMIN_TUTOR_VERIFICATION);
    expect(hrefOf('3')).toBe(ROUTES.ADMIN_REFUNDS);
    expect(hrefOf('4')).toBe(ROUTES.ADMIN_PAYOUTS);
    expect(hrefOf('5')).toBeUndefined();
    expect(hrefOf('6')).toBeUndefined();
  });

  it('shows empty, loading and error states', () => {
    mocks.useActivityHistory.mockReturnValue(ok([], 1));
    const { rerender } = renderTable();
    expect(screen.getByText('No activity for these filters.')).toBeInTheDocument();

    mocks.useActivityHistory.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    rerender(
      <MemoryRouter>
        <ActivityHistoryTable />
      </MemoryRouter>
    );
    expect(screen.getByText('Loading activity…')).toBeInTheDocument();

    mocks.useActivityHistory.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    rerender(
      <MemoryRouter>
        <ActivityHistoryTable />
      </MemoryRouter>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load activity history.');
  });
});
