import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MessagingPage from '@/pages/MessagingPage';
import { useAuthStore } from '@/store/auth.store';
import type { Cohort } from '@/types';

const { useMyCohortsMock } = vi.hoisted(() => ({ useMyCohortsMock: vi.fn() }));

vi.mock('@/hooks/useCohort', () => ({ useMyCohorts: () => useMyCohortsMock() }));
vi.mock('@/components/messaging/MessageThreadView', () => ({
  default: ({ cohortId }: { cohortId: string }) => <div data-testid="thread">{cohortId}</div>,
}));

vi.mock('@/hooks/useSessions', () => ({
  useUpcomingSessions: () => ({
    data: {
      sessions: [
        { cohortId: 'math', subjectName: 'Mathematics', scheduledStart: '2026-12-30T11:00:00Z' },
      ],
    },
  }),
}));

const cohort = (over: Partial<Cohort> = {}): Cohort => ({
  cohortId: 'c1',
  cohortMembershipId: 'm1',
  format: 'ONE_TO_ONE',
  status: 'ACTIVE',
  targetGroupSize: 1,
  groupFormationWindowExpiresAt: null,
  membershipStatus: 'ACTIVE',
  ...over,
});

function mockCohorts(cohorts: Cohort[]) {
  useMyCohortsMock.mockReturnValue({ data: { cohorts }, isLoading: false, isError: false });
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: null });
});

describe('MessagingPage', () => {
  it('renders an EmptyState and no thread UI with zero cohorts', () => {
    useAuthStore.setState({
      user: { id: 'u1', role: 'STUDENT', email: null, phone: null },
    });
    mockCohorts([]);
    render(<MessagingPage />, { wrapper: MemoryRouter });
    expect(screen.getByRole('status')).toHaveTextContent('You have no active class yet.');
    expect(screen.queryByTestId('thread')).toBeNull();
    expect(screen.getByRole('link', { name: 'Find a tutor' })).toHaveAttribute(
      'href',
      '/student/find-tutor'
    );
  });

  it('ignores cohorts that are not ACTIVE', () => {
    mockCohorts([cohort({ status: 'FORMING' }), cohort({ cohortId: 'c2', status: 'ENDED' })]);
    render(<MessagingPage />, { wrapper: MemoryRouter });
    expect(screen.getByRole('status')).toHaveTextContent('You have no active class yet.');
  });

  it('skips the picker with exactly one active cohort', () => {
    mockCohorts([cohort({ cohortId: 'c1' }), cohort({ cohortId: 'c9', status: 'ENDED' })]);
    render(<MessagingPage />, { wrapper: MemoryRouter });
    expect(screen.getByTestId('thread')).toHaveTextContent('c1');
    expect(screen.queryByRole('button', { name: /Class 1/ })).toBeNull();
  });

  it('shows a picker first with several cohorts, then the chosen thread', () => {
    mockCohorts([cohort({ cohortId: 'c1' }), cohort({ cohortId: 'c2', format: 'ONE_TO_THREE' })]);
    render(<MessagingPage />, { wrapper: MemoryRouter });
    expect(screen.queryByTestId('thread')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Class 2/ }));
    expect(screen.getByTestId('thread')).toHaveTextContent('c2');
    fireEvent.click(screen.getByRole('button', { name: 'Back to conversations' }));
    expect(screen.queryByTestId('thread')).toBeNull();
  });

  it('shows loading and error states', () => {
    useMyCohortsMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const { unmount } = render(<MessagingPage />, { wrapper: MemoryRouter });
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    unmount();

    useMyCohortsMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<MessagingPage />, { wrapper: MemoryRouter });
    expect(screen.getByText(/couldn.t load your conversations/i)).toBeInTheDocument();
  });
});

it('filters classes using only the matching schedule and drops stale selections', () => {
  useAuthStore.setState({ user: { id: 'me', role: 'TUTOR', email: null, phone: null } });
  const second = cohort({ cohortId: 'math', format: 'ONE_TO_THREE' });
  mockCohorts([cohort(), second]);
  const view = render(<MessagingPage />, { wrapper: MemoryRouter });
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'math' } });
  expect(screen.queryByRole('button', { name: /Class 1/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Mathematics/ }));
  expect(screen.getByTestId('thread')).toHaveTextContent('math');
  mockCohorts([cohort(), cohort({ cohortId: 'new' })]);
  view.rerender(<MessagingPage />);
  expect(screen.queryByTestId('thread')).toBeNull();
  expect(screen.getByText('No matching classes')).toBeInTheDocument();
});
it('explains pending payment without requesting a conversation', () => {
  useAuthStore.setState({ user: { id: 'me', role: 'STUDENT', email: null, phone: null } });
  mockCohorts([cohort({ membershipStatus: 'PENDING_PAYMENT' })]);
  render(<MessagingPage />, { wrapper: MemoryRouter });
  expect(screen.queryByTestId('thread')).toBeNull();
  expect(screen.getByRole('link', { name: 'View payments' })).toHaveAttribute('href', '/payments');
  expect(screen.getByRole('link', { name: 'Report a concern' })).toHaveAttribute(
    'href',
    '/complaints'
  );
});
it('offers a retry after an inbox failure', () => {
  const refetch = vi.fn();
  useMyCohortsMock.mockReturnValue({ isError: true, refetch });
  render(<MessagingPage />, { wrapper: MemoryRouter });
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(refetch).toHaveBeenCalledOnce();
});
