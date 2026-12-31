import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import TutorAchievementsPage from '@/pages/tutor/TutorAchievementsPage';
import { studentPath } from '@/lib/studentPath';
import AchievementsPage from '@/pages/student/AchievementsPage';
import { useAuthStore } from '@/store/auth.store';
import type { ParentStudentRelationship, Role, XPProgress } from '@/types';

const mocks = vi.hoisted(() => ({
  progress: vi.fn(),
  badges: vi.fn(),
  rels: vi.fn(),
  catalog: vi.fn(),
}));

vi.mock('@/hooks/useGamification', () => ({
  useMyProgress: (id?: string) => mocks.progress(id),
  useMyBadges: (id?: string) => mocks.badges(id),
  useBadgeCatalog: (id?: string) => mocks.catalog(id),
}));
vi.mock('@/hooks/useGuardianship', () => ({ useMyRelationships: () => mocks.rels() }));

const rel = (
  id: string,
  studentId: string,
  status: ParentStudentRelationship['status'] = 'ACTIVE'
): ParentStudentRelationship => ({
  id,
  studentId,
  parentId: 'p1',
  status,
  createdAt: '2026-01-05T10:00:00.000Z',
});

const ok = <T,>(data: T) => ({ data, isLoading: false, isError: false });

function setup(
  role: Role,
  relationships: ParentStudentRelationship[] = [],
  badges = true,
  recentEntries: XPProgress['recentEntries'] = [],
  path = '/student/achievements'
) {
  useAuthStore.setState({ user: { id: 'u1', email: 'a@b.co', phone: null, role } });
  mocks.progress.mockReturnValue(
    ok({
      totalXP: 4500,
      streak: { currentStreakDays: 0, longestStreakDays: 12, lastActivityDate: '2026-01-01' },
      recentEntries,
    })
  );
  mocks.badges.mockReturnValue(
    ok({
      badges: badges
        ? [{ badgeId: 'b1', name: 'First Class', description: 'Attended', earnedAt: '2026-01-02' }]
        : [],
    })
  );
  mocks.rels.mockReturnValue(ok({ relationships }));
  render(
    <MemoryRouter initialEntries={[path]}>
      <AchievementsPage />
    </MemoryRouter>
  );
}

describe('AchievementsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.catalog.mockReturnValue(ok({ badges: [] }));
  });

  it('shows unearned badges as locked with how to earn them', () => {
    mocks.catalog.mockReturnValue(
      ok({
        badges: [
          {
            badgeId: 'b9',
            name: 'Streak 7',
            description: 'Kept a 7-day streak.',
            criteria: 'Reach a 7-day streak.',
            earned: false,
            earnedAt: null,
          },
          {
            badgeId: 'b1',
            name: 'First Class',
            description: 'Attended',
            criteria: 'Attend 1 class.',
            earned: true,
            earnedAt: '2026-01-02',
          },
        ],
      })
    );
    setup('STUDENT');
    expect(screen.getByText('Locked badges')).toBeInTheDocument();
    expect(screen.getByText('Reach a 7-day streak.')).toBeInTheDocument();
    expect(screen.queryByText('Attend 1 class.')).not.toBeInTheDocument();
  });

  it('renders for Student and for Parent', () => {
    setup('STUDENT');
    expect(screen.getByRole('heading', { name: 'Achievements' })).toBeInTheDocument();
    expect(screen.getByText('First Class')).toBeInTheDocument();
  });

  it('renders for Parent with one linked child', () => {
    setup('PARENT', [rel('r1', 's1')]);
    expect(screen.getByRole('heading', { name: 'Achievements' })).toBeInTheDocument();
    expect(screen.getByText('First Class')).toBeInTheDocument();
  });

  it('Student calls the hooks with no studentId and never loads relationships', () => {
    setup('STUDENT');
    expect(mocks.progress).toHaveBeenCalledWith(undefined);
    expect(mocks.badges).toHaveBeenCalledWith(undefined);
    expect(mocks.rels).not.toHaveBeenCalled();
  });

  it('Parent with one ACTIVE child auto-resolves, no selector', () => {
    setup('PARENT', [rel('r1', 's1')]);
    expect(mocks.progress).toHaveBeenCalledWith('s1');
    expect(mocks.badges).toHaveBeenCalledWith('s1');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('Parent with several children: options come only from own ACTIVE relationships', () => {
    setup('PARENT', [
      { ...rel('r1', 's1'), studentName: 'First Child' },
      rel('r2', 's2'),
      rel('r3', 's3', 'REVOKED'),
    ]);
    const values = screen.getAllByRole('option').map((o) => (o as HTMLOptionElement).value);
    expect(values).toEqual(['s1', 's2']);
    expect(screen.getByRole('option', { name: 'First Child' })).toHaveValue('s1');
    expect(screen.getByRole('option', { name: 'Student 2' })).toHaveValue('s2');
    expect(mocks.progress).toHaveBeenLastCalledWith('s1');

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 's2' } });
    expect(mocks.progress).toHaveBeenLastCalledWith('s2');
    expect(mocks.badges).toHaveBeenLastCalledWith('s2');
  });

  it('Parent with no ACTIVE child sees an empty state and no gamification request', () => {
    setup('PARENT', [rel('r1', 's1', 'INVITED')]);
    expect(screen.getByText('No linked students yet.')).toBeInTheDocument();
    expect(mocks.progress).not.toHaveBeenCalled();
  });

  it('shows the badge empty state and the XP total', () => {
    setup('STUDENT', [], false);
    expect(
      screen.getByText(/No badges earned yet\. Badges recognize milestones/)
    ).toBeInTheDocument();
    expect(screen.getByText('4500 XP total')).toBeInTheDocument();
    expect(screen.getByText('No XP activity yet.')).toBeInTheDocument();
  });

  it('shows recent XP awards and deductions in API order', () => {
    setup('STUDENT', [], false, [
      { amount: -10, reason: 'OTHER', createdAt: '2026-01-04T12:00:00Z' },
      { amount: 50, reason: 'CLASS_ATTENDED', createdAt: '2026-01-01T12:00:00Z' },
    ]);
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('-10 XP');
    expect(rows[1]).toHaveTextContent('Class attended');
    expect(rows[1]).toHaveTextContent('+50 XP');
  });

  it('shows a loading state', () => {
    useAuthStore.setState({ user: { id: 'u1', email: 'a@b.co', phone: null, role: 'STUDENT' } });
    mocks.progress.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    mocks.badges.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    render(
      <MemoryRouter>
        <AchievementsPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
  it('preserves a parent link to a specific active child', () => {
    const path = studentPath('/student/achievements', 's2');
    setup('PARENT', [rel('r1', 's1'), rel('r2', 's2')], true, [], path);
    expect(screen.getByRole('combobox')).toHaveValue('s2');
    expect(mocks.progress).toHaveBeenCalledWith('s2');
    expect(mocks.catalog).toHaveBeenCalledWith('s2');
    expect(mocks.progress).not.toHaveBeenCalledWith('s1');
  });
  it('blocks stale child links until an active student is chosen', () => {
    setup(
      'PARENT',
      [rel('r1', 's1'), rel('r2', 's2'), rel('r3', 's3', 'REVOKED')],
      true,
      [],
      '/student/achievements?studentId=s3'
    );
    expect(screen.getByRole('alert')).toHaveTextContent('unavailable');
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(mocks.badges).not.toHaveBeenCalled();
    expect(mocks.progress).not.toHaveBeenCalled();
    expect(mocks.catalog).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 's1' } });
    expect(mocks.badges).toHaveBeenCalledWith('s1');
  });
  it('filters earned and locked badges and avoids duplicate cards on stale catalog data', () => {
    mocks.catalog.mockReturnValue(
      ok({
        badges: [
          { badgeId: 'b1', name: 'First Class', earned: false },
          { badgeId: 'b2', name: 'Streak 7', criteria: 'Reach a 7-day streak.', earned: false },
        ],
      })
    );
    setup('STUDENT');
    expect(screen.getAllByText('First Class')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Locked' }));
    expect(screen.queryByText('First Class')).toBeNull();
    expect(screen.getByText('Reach a 7-day streak.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Earned' }));
    expect(screen.queryByText('Streak 7')).toBeNull();
    expect(screen.getByText('First Class')).toBeInTheDocument();
  });
  it('keeps earned badges when the catalog fails and retries only that request', () => {
    const retry = vi.fn();
    mocks.catalog.mockReturnValue({ isError: true, refetch: retry });
    setup('STUDENT');
    expect(screen.getByText('First Class')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledOnce();
  });
  it('keeps tutor achievements independent of student XP', () => {
    mocks.badges.mockReturnValue(
      ok({
        badges: [
          {
            badgeId: 'b1',
            name: 'First Class Taught',
            description: 'Taught a class',
            earnedAt: '2026-12-01',
          },
        ],
      })
    );
    render(<TutorAchievementsPage />);
    expect(screen.getByText('First Class Taught')).toBeInTheDocument();
    expect(screen.getByText('1 badge earned')).toBeInTheDocument();
    expect(mocks.progress).not.toHaveBeenCalled();
    expect(mocks.catalog).toHaveBeenCalledWith(undefined);
  });
});
