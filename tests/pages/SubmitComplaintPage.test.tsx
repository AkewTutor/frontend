import { render, screen, fireEvent, within } from '@testing-library/react';
import { createElement } from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import SubmitComplaintPage from '@/pages/SubmitComplaintPage';
import { useMyComplaintDetail, useMyComplaints } from '@/hooks/useComplaints';

vi.mock('@/hooks/useComplaints');
vi.mock('@/components/support/ComplaintForm', () => ({
  default: () => createElement('div', { 'data-testid': 'complaint-form' }),
}));
vi.mock('@/components/common/EmptyState', () => ({
  default: ({ message }: { message: string }) =>
    createElement('div', { 'data-testid': 'empty-state' }, message),
}));
vi.mock('@/components/common/StatusBadge', () => ({
  default: ({ status }: { status: string }) =>
    createElement('span', { 'data-testid': 'status-badge' }, status),
}));

const row = (id: string, status = 'OPEN', category = 'SESSION_ISSUE') => ({
  id,
  category,
  status,
  createdAt: '2026-10-01T10:00:00Z',
  resolvedAt: null,
});

const mockList = (complaints: unknown[], total = complaints.length) =>
  vi.mocked(useMyComplaints).mockReturnValue({
    data: { complaints, page: 1, limit: 20, total },
    isLoading: false,
    error: null,
  } as never);

const renderPage = () => {
  const view = render(createElement(SubmitComplaintPage));
  fireEvent.click(screen.getByRole('button', { name: 'View history' }));
  return view;
};

describe('SubmitComplaintPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockList([row('c1'), row('c2', 'RESOLVED', 'PAYMENT_ISSUE')]);
  });

  it('distinguishes an empty filter from an empty history', () => {
    mockList([]);
    renderPage();
    fireEvent.change(screen.getByLabelText('Filter by status'), { target: { value: 'OPEN' } });
    expect(screen.getByRole('status')).toHaveTextContent('No complaints match this status.');
  });
  it('keeps the form available when retrying a history error', () => {
    const refetch = vi.fn();
    vi.mocked(useMyComplaints).mockReturnValue({ error: new Error('offline'), refetch } as never);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByTestId('complaint-form')).toBeInTheDocument();
  });

  it('loads history only on request and returns to the same form', () => {
    render(createElement(SubmitComplaintPage));
    const form = screen.getByTestId('complaint-form');
    expect(form).toBeVisible();
    expect(useMyComplaints).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'View history' }));
    expect(form).not.toBeVisible();
    expect(screen.getByTestId('complaint-c1')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Back to form' }));
    expect(form).toBeVisible();
    expect(screen.queryByTestId('complaint-c1')).toBeNull();
  });
  it('shows only the caller?s history when requested', () => {
    renderPage();
    expect(screen.getByTestId('complaint-form')).toBeInTheDocument();
    expect(screen.getByTestId('complaint-c1')).toBeInTheDocument();
    expect(screen.getByTestId('complaint-c2')).toBeInTheDocument();
    expect(vi.mocked(useMyComplaints)).toHaveBeenLastCalledWith(undefined, 1);
    expect(screen.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('empty history shows a calm empty state', () => {
    mockList([]);
    renderPage();
    expect(screen.getByText('You have not filed any complaints.')).toBeInTheDocument();
    expect(screen.getByTestId('complaint-form')).toBeInTheDocument();
  });

  it('opens the selected complaint and shows its description and resolution', () => {
    vi.mocked(useMyComplaintDetail).mockReturnValue({
      data: {
        ...row('c2', 'RESOLVED', 'PAYMENT_ISSUE'),
        description: 'The payment was recorded twice.',
        resolutionAction: 'REFUND_ISSUED',
        resolvedAt: '2026-10-02T10:00:00Z',
      },
    } as never);
    renderPage();
    expect(useMyComplaintDetail).not.toHaveBeenCalled();
    const complaint = within(screen.getByTestId('complaint-c2'));
    fireEvent.click(complaint.getByRole('button', { name: 'View details' }));
    expect(useMyComplaintDetail).toHaveBeenCalledWith('c2');
    expect(complaint.getByText('The payment was recorded twice.')).toBeInTheDocument();
    expect(complaint.getByText('Resolution: Refund issued')).toBeInTheDocument();
    fireEvent.click(complaint.getByRole('button', { name: 'Hide details' }));
    expect(complaint.queryByText('Resolution: Refund issued')).not.toBeInTheDocument();
  });

  it('status filter re-queries and resets to page 1', () => {
    mockList([row('c1')], 45);
    renderPage();
    fireEvent.click(screen.getByText('Next'));
    expect(vi.mocked(useMyComplaints)).toHaveBeenLastCalledWith(undefined, 2);
    fireEvent.change(screen.getByLabelText('Filter by status'), { target: { value: 'RESOLVED' } });
    expect(vi.mocked(useMyComplaints)).toHaveBeenLastCalledWith('RESOLVED', 1);
  });

  it('shows loading and error states', () => {
    vi.mocked(useMyComplaints).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as never);
    const { unmount } = renderPage();
    expect(screen.getByText('Loading your complaints...')).toBeInTheDocument();
    unmount();
    vi.mocked(useMyComplaints).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('x'),
    } as never);
    renderPage();
    expect(screen.getByText('Could not load your complaints.')).toBeInTheDocument();
  });
});
