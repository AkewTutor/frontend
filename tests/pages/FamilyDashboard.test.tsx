import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import RoleHomePage from '@/pages/RoleHomePage';
import { useAuthStore } from '@/store/auth.store';

const mocks = vi.hoisted(() => ({
  relationships: vi.fn(),
  sessions: vi.fn(),
  payment: vi.fn(),
  history: vi.fn(),
  progress: vi.fn(),
}));
vi.mock('@/hooks/useGuardianship', () => ({ useMyRelationships: mocks.relationships }));
vi.mock('@/hooks/useSessions', () => ({ useUpcomingSessions: mocks.sessions }));
vi.mock('@/hooks/useNextPaymentDue', () => ({ useNextPaymentDue: mocks.payment }));
vi.mock('@/hooks/useAssessmentQuiz', () => ({ useAssessmentHistory: mocks.history }));
vi.mock('@/hooks/useGamification', () => ({ useMyProgress: mocks.progress }));

const children = ['A', 'B', 'C', 'D'].map((studentId, index) => ({
  studentId,
  id: 'link-' + studentId,
  studentName: 'Child ' + studentId,
  status: ['ACTIVE', 'ACTIVE', 'INVITED', 'REVOKED'][index],
}));
function show(path = '/parent') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <RoleHomePage />
    </MemoryRouter>
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: { id: 'parent', role: 'PARENT', email: null, phone: null } });
  mocks.relationships.mockReturnValue({ data: { relationships: children } });
  mocks.sessions.mockImplementation(({ studentId }) => ({
    data: { sessions: [], total: studentId === 'A' ? 6 : 9 },
  }));
  mocks.payment.mockImplementation((id) => ({
    data: { items: id === 'B' ? [{ cohortMembershipId: 'payment', status: 'PAUSED' }] : [] },
  }));
  mocks.progress.mockReturnValue({ data: { streak: { currentStreakDays: 2 } } });
  mocks.history.mockReturnValue({
    data: {
      history: [
        { studentId: 'A', quizTitle: 'Geometry', score: 3, total: 4, submittedAt: '2026-11-01' },
        { studentId: 'B', quizTitle: 'Science', score: 4, total: 5, submittedAt: '2026-11-01' },
        {
          studentId: 'B',
          quizTitle: 'Reset quiz',
          score: 0,
          total: 5,
          supersededAt: '2026-12-01',
          submittedAt: '2026-11-02',
        },
        {
          studentId: 'B',
          quizTitle: 'Removed quiz',
          score: 0,
          total: 5,
          quizDeleted: true,
          submittedAt: '2026-11-02',
        },
      ],
    },
  });
});
describe('parent family overview', () => {
  it('switches every read, score and destination to the selected active child', () => {
    show();
    expect(screen.queryByText('Child C')).toBeNull();
    expect(screen.queryByText('Child D')).toBeNull();
    expect(screen.getByRole('button', { name: 'Geometry 75%' })).toBeInTheDocument();
    expect(screen.queryByText('Science')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Child B' }));
    expect(mocks.sessions).toHaveBeenCalledWith({ studentId: 'B', upcoming: true, limit: 100 });
    expect(mocks.sessions).toHaveBeenCalledWith({ studentId: 'B', status: 'COMPLETED', limit: 1 });
    expect(mocks.payment).toHaveBeenLastCalledWith('B');
    expect(mocks.progress).toHaveBeenLastCalledWith('B');
    expect(mocks.history).toHaveBeenLastCalledWith({ studentId: 'B' });
    expect(screen.queryByText('Geometry')).toBeNull();
    expect(screen.getByRole('button', { name: 'Science 80%' })).toBeInTheDocument();
    expect(screen.queryByText(/Reset quiz|Removed quiz/)).toBeNull();
    expect(screen.getByRole('link', { name: 'View payments' })).toHaveAttribute(
      'href',
      '/payments?studentId=B'
    );
    expect(screen.getByRole('link', { name: 'View schedule' })).toHaveAttribute(
      'href',
      '/student/upcoming-classes?studentId=B'
    );
    expect(screen.getByRole('link', { name: 'Assessment history' })).toHaveAttribute(
      'href',
      '/parent/assessments?studentId=B'
    );
  });
  it.each(['C', 'D', 'unknown'])(
    'blocks inactive or invalid link %s before child queries',
    (id) => {
      show('/parent?studentId=' + id);
      expect(screen.getByRole('alert')).toHaveTextContent('unavailable');
      for (const hook of [mocks.sessions, mocks.history, mocks.progress, mocks.payment])
        expect(hook).not.toHaveBeenCalled();
    }
  );
  it('offers guardian settings without any active link', () => {
    mocks.relationships.mockReturnValue({ data: { relationships: children.slice(2) } });
    show();
    expect(screen.getByText('No active student links')).toBeInTheDocument();
    expect(mocks.sessions).not.toHaveBeenCalled();
  });
  it('clears previous child data while the new schedule loads', () => {
    show();
    mocks.sessions.mockReturnValue({ isLoading: true });
    mocks.history.mockReturnValue({ isLoading: true });
    fireEvent.click(screen.getByRole('button', { name: 'Child B' }));
    expect(screen.queryByText('Geometry')).toBeNull();
    expect(screen.getByText('Loading schedule...')).toBeInTheDocument();
  });
  it('retries a failed relationship read without loading child data', () => {
    const refetch = vi.fn();
    mocks.relationships.mockReturnValue({ isError: true, refetch });
    show();
    fireEvent.click(screen.getByText('Try again'));
    expect(refetch).toHaveBeenCalledOnce();
    expect(mocks.history).not.toHaveBeenCalled();
  });
});
