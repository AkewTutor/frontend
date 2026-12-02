import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MessageThreadView from '@/components/messaging/MessageThreadView';
import { useAuthStore } from '@/store/auth.store';

const { useThreadMock, useMessagesMock } = vi.hoisted(() => ({
  useThreadMock: vi.fn(),
  useMessagesMock: vi.fn(),
}));

vi.mock('@/hooks/useMessaging', () => ({
  useThread: (id: string) => useThreadMock(id),
  useMessages: (id: string, page: number) => useMessagesMock(id, page),
  useSendMessage: () => ({ mutate: vi.fn(), isPending: false }),
}));

const msg = (id: string, senderId: string, senderName: string | undefined, body: string) => ({
  id,
  senderId,
  senderRole: 'STUDENT',
  senderName,
  body,
  createdAt: '2026-09-08T15:56:00Z',
});

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: { id: 'me', role: 'STUDENT', email: null, phone: null } });
  useThreadMock.mockReturnValue({
    data: { id: 'th1', cohortId: 'c1', format: 'ONE_TO_THREE', status: 'ACTIVE', participantCount: 4 },
    isLoading: false,
    isError: false,
    error: null,
  });
});

function renderWith(messages: unknown[]) {
  useMessagesMock.mockReturnValue({
    data: { messages, page: 1, limit: 50, total: messages.length },
    isLoading: false,
    isError: false,
    error: null,
  });
  return render(
    <MemoryRouter>
      <MessageThreadView cohortId="c1" />
    </MemoryRouter>,
  );
}

describe('MessageThreadView sender names and colors', () => {
  it('shows the sender name, and You for own messages', () => {
    renderWith([msg('1', 'u-a', 'Abel', 'hi from abel'), msg('2', 'me', 'Me', 'my message')]);
    expect(screen.getByText('Abel')).toBeInTheDocument();
    expect(screen.getByText('You')).toBeInTheDocument();
  });

  it('gives different senders different colors and keeps one sender stable', () => {
    renderWith([
      msg('1', 'u-a', 'Abel', 'one'),
      msg('2', 'u-b', 'Sara', 'two'),
      msg('3', 'u-a', 'Abel', 'three'),
    ]);
    const cls = (t: string) => screen.getByText(t).closest('li')?.className;
    expect(cls('one')).not.toBe(cls('two'));
    expect(cls('one')).toBe(cls('three'));
  });

  it('falls back to the role when no name is sent', () => {
    renderWith([msg('1', 'u-a', undefined, 'no name')]);
    expect(screen.getByText('Student')).toBeInTheDocument();
  });
});