import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ConversationsPage from '@/pages/admin/ConversationsPage';

const useAdminThreadsMock = vi.fn();
vi.mock('@/hooks/useAdminMessaging', () => ({
  useAdminThreads: (...args: unknown[]) => useAdminThreadsMock(...args),
}));

const thread = (over: Record<string, unknown> = {}) => ({
  id: 'th1',
  cohortId: 'c1',
  status: 'ACTIVE',
  createdAt: '2026-09-08T15:56:00Z',
  messageCount: 4,
  format: 'ONE_TO_THREE',
  subjectName: 'Math',
  tutorName: 'Tutor T',
  studentNames: ['Sam', 'Sue'],
  ...over,
});

function mockThreads(threads: unknown[]) {
  useAdminThreadsMock.mockReturnValue({
    data: { threads, page: 1, limit: 20, total: threads.length },
    isLoading: false,
    isError: false,
  });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <ConversationsPage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ConversationsPage', () => {
  it('lists each conversation with names and a review link', () => {
    mockThreads([thread()]);
    renderPage();
    expect(screen.getByText('Math')).toBeInTheDocument();
    expect(screen.getByText('Tutor: Tutor T')).toBeInTheDocument();
    expect(screen.getByText('Students: Sam, Sue')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review conversation' })).toHaveAttribute(
      'href',
      '/admin/messaging/th1'
    );
  });

  it('shows an empty state when there are no conversations', () => {
    mockThreads([]);
    renderPage();
    expect(screen.getByText('No conversations yet.')).toBeInTheDocument();
  });

  it('shows an error message when loading fails', () => {
    useAdminThreadsMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    renderPage();
    expect(screen.getByText(/couldn't load conversations/i)).toBeInTheDocument();
  });
});
