import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import NotificationsPage from '@/pages/NotificationsPage';

const { mutate, useMyNotificationsMock } = vi.hoisted(() => ({
  mutate: vi.fn(),
  useMyNotificationsMock: vi.fn(),
}));

vi.mock('@/hooks/useNotifications', () => ({
  useMyNotifications: (...args: unknown[]) => useMyNotificationsMock(...args),
  useMarkRead: () => ({ mutate }),
}));

function makeNotification(id: string, readAt: string | null = null) {
  return {
    id,
    type: 'NEW_MESSAGE',
    payload: {},
    channel: 'PUSH',
    status: 'SENT',
    sentAt: null,
    readAt,
    createdAt: '2026-10-06T10:00:00.000Z',
  };
}

function mockResult(
  notifications: ReturnType<typeof makeNotification>[],
  total = notifications.length
) {
  useMyNotificationsMock.mockReturnValue({
    data: { notifications, page: 1, limit: 20, total },
    isLoading: false,
    isError: false,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('NotificationsPage', () => {
  it('renders EmptyState, not an error, for an empty list', () => {
    mockResult([]);
    render(<NotificationsPage />);
    expect(screen.getByRole('status')).toHaveTextContent('You have no notifications.');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('marks read when an unread row is opened (side effect)', () => {
    mockResult([makeNotification('n1')]);
    render(<NotificationsPage />);
    fireEvent.click(screen.getByTestId('row-n1'));
    expect(mutate).toHaveBeenCalledWith('n1');
  });

  it('marks read with the explicit button', () => {
    mockResult([makeNotification('n1')]);
    render(<NotificationsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Mark read' }));
    expect(mutate).toHaveBeenCalledWith('n1');
  });

  it('does not offer mark read for already-read rows', () => {
    mockResult([makeNotification('n1', '2026-10-06T11:00:00.000Z')]);
    render(<NotificationsPage />);
    expect(screen.queryByRole('button', { name: 'Mark read' })).toBeNull();
  });

  it('opens a specific class outcome from an already-read make-up notice', () => {
    mockResult([
      {
        ...makeNotification('n1', '2026-10-06T11:00:00.000Z'),
        type: 'MAKEUP_SCHEDULED',
        payload: {
          title: 'Make-up class scheduled',
          link: '/student/upcoming-classes?attendance=session-1',
        },
      },
    ]);
    render(
      <MemoryRouter initialEntries={['/notifications']}>
        <Routes>
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/student/upcoming-classes" element={<h1>Class outcome</h1>} />
        </Routes>
      </MemoryRouter>
    );
    const notice = screen.getByRole('link', { name: /Make-up class scheduled/ });
    expect(notice).toHaveAttribute('href', '/student/upcoming-classes?attendance=session-1');
    fireEvent.click(notice);
    expect(screen.getByRole('heading', { name: 'Class outcome' })).toBeInTheDocument();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('flips the unread filter and resets to page 1', () => {
    mockResult([makeNotification('n1')]);
    render(<NotificationsPage />);
    expect(useMyNotificationsMock).toHaveBeenLastCalledWith(false, 1);
    fireEvent.click(screen.getByLabelText('Unread only'));
    expect(useMyNotificationsMock).toHaveBeenLastCalledWith(true, 1);
  });

  it('paginates with Next and Previous', () => {
    mockResult([makeNotification('n1')], 45);
    render(<NotificationsPage />);
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(useMyNotificationsMock).toHaveBeenLastCalledWith(false, 2);
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(useMyNotificationsMock).toHaveBeenLastCalledWith(false, 1);
  });
});

it('returns to a valid unread page when its last item disappears', () => {
  mockResult([makeNotification('n1')], 21);
  const view = render(<NotificationsPage />);
  fireEvent.click(screen.getByLabelText('Unread only'));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(useMyNotificationsMock).toHaveBeenLastCalledWith(true, 2);
  mockResult([], 20);
  view.rerender(<NotificationsPage />);
  expect(useMyNotificationsMock).toHaveBeenLastCalledWith(true, 1);
});

it('distinguishes a cleared unread filter from an empty account', () => {
  mockResult([]);
  render(<NotificationsPage />);
  fireEvent.click(screen.getByLabelText('Unread only'));
  expect(screen.getByRole('status')).toHaveTextContent('No unread notifications');
  fireEvent.click(screen.getByText('Show all notifications'));
  expect(screen.getByRole('status')).toHaveTextContent('You have no notifications.');
});

it('offers retry instead of showing a failed read as empty', () => {
  const refetch = vi.fn();
  useMyNotificationsMock.mockReturnValue({ isError: true, refetch });
  render(<NotificationsPage />);
  fireEvent.click(screen.getByText('Try again'));
  expect(refetch).toHaveBeenCalledOnce();
  expect(screen.queryByText('You have no notifications.')).toBeNull();
});

it('groups by local day, keeps full announcement text and marks a linked item without navigating', () => {
  const first = {
    ...makeNotification('first'),
    payload: { title: 'Schedule changed', link: '/student/upcoming-classes' },
  };
  const other = {
    ...makeNotification('other'),
    createdAt: '2026-10-02T12:00:00Z',
    payload: { title: 'Announcement', body: 'Bring notes.' },
  };
  mockResult([first, other]);
  render(
    <MemoryRouter>
      <NotificationsPage />
    </MemoryRouter>
  );
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
  expect(screen.getByText('Bring notes.')).toBeVisible();
  fireEvent.click(screen.getAllByRole('button', { name: 'Mark read' })[0]);
  expect(mutate).toHaveBeenCalledWith('first');
  expect(screen.getByRole('link')).toHaveAttribute('href', '/student/upcoming-classes');
});
