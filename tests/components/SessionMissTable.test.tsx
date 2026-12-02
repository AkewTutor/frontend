import { render as renderWithOptions, screen, fireEvent } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import SessionMissTable from '@/components/class-delivery/SessionMissTable';
import type { SessionMiss } from '@/types';
import { vi, describe, it, expect } from 'vitest';

vi.mock('@/components/common/EmptyState', () => ({
  default: ({ message }: { message: string }) =>
    createElement('div', { 'data-testid': 'empty-state' }, message),
}));
vi.mock('@/components/ui/button', () => ({
  Button: ({
    children,
    disabled,
    onClick,
  }: {
    children: ReactNode;
    disabled?: boolean;
    onClick?: () => void;
  }) => createElement('button', { disabled, onClick }, children),
}));

const miss = (o: Partial<SessionMiss> = {}): SessionMiss => ({
  id: '1',
  sessionId: 's1',
  causedBy: 'STUDENT',
  missType: 'NO_SHOW',
  tutorId: 't1',
  makeupSessionId: null,
  createdAt: '2024-01-01',
  ...o,
});
const base = { page: 1, limit: 10, total: 1, onPageChange: vi.fn() };
const render = (element: ReactNode) => renderWithOptions(element, { wrapper: MemoryRouter });

describe('SessionMissTable', () => {
  it('renders loading state', () => {
    render(createElement(SessionMissTable, { ...base, misses: [], isLoading: true }));
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders EmptyState when misses is empty', () => {
    render(createElement(SessionMissTable, { ...base, misses: [] }));
    expect(screen.getByTestId('empty-state')).toHaveTextContent('No session misses found.');
  });

  it('renders Previous and Next, disables them at the bounds, and shows the page count', () => {
    const onPageChange = vi.fn();
    render(createElement(SessionMissTable, { ...base, misses: [miss()], total: 25, onPageChange }));
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeDisabled();
    expect(screen.getByText('Next')).not.toBeDisabled();
    fireEvent.click(screen.getByText('Next'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('make-up column shows Queued with makeupSessionId and None without', () => {
    render(
      createElement(SessionMissTable, {
        ...base,
        total: 2,
        misses: [miss({ id: '1', makeupSessionId: 'm1' }), miss({ id: '2' })],
      })
    );
    expect(screen.getByText('Queued')).toBeInTheDocument();
    expect(screen.getByText('None')).toBeInTheDocument();
  });

  it('tutor column only with showTutor; tutor click calls onSelectTutor', () => {
    const onSelectTutor = vi.fn();
    const misses = [miss({ subjectName: 'Mathematics', tutorName: 'Abel Tesfaye' })];
    const { rerender } = render(createElement(SessionMissTable, { ...base, misses }));
    expect(screen.queryByRole('columnheader', { name: 'Tutor' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mathematics' })).toHaveAttribute(
      'href',
      '/tutor/conduct-class/s1'
    );
    rerender(createElement(SessionMissTable, { ...base, misses, showTutor: true, onSelectTutor }));
    expect(screen.getByRole('columnheader', { name: 'Tutor' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Mathematics' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Abel Tesfaye' }));
    expect(onSelectTutor).toHaveBeenCalledWith('t1', 'Abel Tesfaye');
  });
});
