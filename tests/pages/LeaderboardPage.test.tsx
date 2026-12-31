import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import LeaderboardPage from '@/pages/student/LeaderboardPage';
import { useAuthStore } from '@/store/auth.store';
import type { ParentStudentRelationship, Role } from '@/types';

const mocks = vi.hoisted(() => ({ board: vi.fn(), rels: vi.fn() }));

vi.mock('@/hooks/useGamification', () => ({
  useLeaderboard: (period: string, id?: string) => mocks.board(period, id),
}));
vi.mock('@/hooks/useGuardianship', () => ({ useMyRelationships: () => mocks.rels() }));

const rel = (id: string, studentId: string): ParentStudentRelationship => ({
  id,
  studentId,
  parentId: 'p1',
  status: 'ACTIVE',
  createdAt: '2026-01-05T10:00:00.000Z',
});

function setup(
  role: Role,
  relationships: ParentStudentRelationship[] = [],
  path = '/student/leaderboard'
) {
  useAuthStore.setState({ user: { id: 'u1', email: 'a@b.co', phone: null, role } });
  mocks.board.mockImplementation((period: string) => ({
    data: {
      grade: 5,
      period,
      callerRank: 2,
      rankings: [
        { rank: 1, displayName: 'Sara T.', xp: 900 },
        { rank: 2, displayName: 'Abebe K.', xp: 800 },
      ],
    },
    isLoading: false,
    isError: false,
  }));
  mocks.rels.mockReturnValue({ data: { relationships }, isLoading: false, isError: false });
  render(
    <MemoryRouter initialEntries={[path]}>
      <LeaderboardPage />
    </MemoryRouter>
  );
}

describe('LeaderboardPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('defaults to WEEKLY with no studentId for a Student', () => {
    setup('STUDENT');
    expect(mocks.board).toHaveBeenLastCalledWith('WEEKLY', undefined);
    expect(screen.getByRole('button', { name: 'Weekly' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('period toggle re-queries with MONTHLY', () => {
    setup('STUDENT');
    fireEvent.click(screen.getByRole('button', { name: 'Monthly' }));
    expect(mocks.board).toHaveBeenLastCalledWith('MONTHLY', undefined);
    expect(screen.getByRole('button', { name: 'Monthly' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders display names as returned and highlights the caller row', () => {
    setup('STUDENT');
    expect(screen.getByText('Abebe K.')).toBeInTheDocument();
    expect(screen.getByText('Abebe K.').closest('tr')).toHaveAttribute('aria-current', 'true');
    expect(screen.getByText('Sara T.').closest('tr')).not.toHaveAttribute('aria-current');
  });

  it('Parent with one child sends that studentId, no selector', () => {
    setup('PARENT', [rel('r1', 's1')]);
    expect(mocks.board).toHaveBeenLastCalledWith('WEEKLY', 's1');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('Parent with several children: selector options from relationships, switching re-queries, period kept', () => {
    setup('PARENT', [rel('r1', 's1'), rel('r2', 's2')]);
    const values = screen.getAllByRole('option').map((o) => (o as HTMLOptionElement).value);
    expect(values).toEqual(['s1', 's2']);

    fireEvent.click(screen.getByRole('button', { name: 'Monthly' }));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 's2' } });
    expect(mocks.board).toHaveBeenLastCalledWith('MONTHLY', 's2');
  });
  it('blocks revoked child links without requesting rankings', () => {
    setup(
      'PARENT',
      [rel('r1', 's1'), { ...rel('r2', 's2'), status: 'REVOKED' }],
      '/student/leaderboard?studentId=s2'
    );
    expect(screen.getByRole('alert')).toHaveTextContent('unavailable');
    expect(mocks.board).not.toHaveBeenCalled();
  });
  it('keeps the linked child after a direct visit', () => {
    setup('PARENT', [rel('r1', 's1'), rel('r2', 's2')], '/student/leaderboard?studentId=s2');
    expect(mocks.board).toHaveBeenCalledWith('WEEKLY', 's2');
    expect(screen.getByText('Selected student')).toBeInTheDocument();
  });
  it('offers the other period when no one is ranked', () => {
    mocks.board.mockReturnValueOnce({ data: { grade: 5, rankings: [], callerRank: 0 } });
    setup('STUDENT');
    expect(screen.getByText('No rank yet')).toBeInTheDocument();
    fireEvent.click(screen.getByText('View monthly rankings'));
    expect(mocks.board).toHaveBeenLastCalledWith('MONTHLY', undefined);
  });
  it('keeps server rank order for equal XP without highlighting an absent caller', () => {
    mocks.board.mockReturnValueOnce({
      data: {
        grade: 5,
        callerRank: 0,
        rankings: [
          { rank: 1, displayName: 'Zed T.', xp: 50 },
          { rank: 2, displayName: 'Abe T.', xp: 50 },
        ],
      },
    });
    setup('STUDENT');
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Zed T.');
    expect(rows[2]).toHaveTextContent('Abe T.');
    expect(screen.queryByText('You')).toBeNull();
  });
  it('hides stale data and offers retry on failure', () => {
    const refetch = vi.fn();
    mocks.board.mockReturnValueOnce({
      isError: true,
      data: { grade: 5, rankings: [], callerRank: 1 },
      refetch,
    });
    setup('STUDENT');
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
    fireEvent.click(screen.getByText('Try again'));
    expect(refetch).toHaveBeenCalledOnce();
  });
});
