import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RoleHomePage from '@/pages/RoleHomePage';
import { useNextPaymentDue } from '@/hooks/useNextPaymentDue';
import { useQuizzesForCohort } from '@/hooks/useAssessmentQuiz';
import { useMyCohorts } from '@/hooks/useCohort';
import { useMyMatchRequests } from '@/hooks/useMatching';
import { useUpcomingSessions } from '@/hooks/useSessions';
import { useAuthStore } from '@/store/auth.store';

vi.mock('@/components/payments/PaymentDueBanner', () => ({ default: () => null }));
vi.mock('@/components/class-delivery/AttendancePrompts', () => ({ default: () => null }));
vi.mock('@/hooks/useCohort', () => ({ useMyCohorts: vi.fn() }));
vi.mock('@/hooks/useMatching', () => ({ useMyMatchRequests: vi.fn() }));
vi.mock('@/hooks/useSessions', () => ({ useUpcomingSessions: vi.fn() }));

vi.mock('@/hooks/useNextPaymentDue', () => ({
  useNextPaymentDue: vi.fn(() => ({ data: { items: [] } })),
}));
vi.mock('@/hooks/useGamification', () => ({
  useMyProgress: () => ({ data: { streak: { currentStreakDays: 4 } } }),
  useMyBadges: () => ({ data: { badges: [] } }),
}));
vi.mock('@/hooks/useAssessmentQuiz', () => ({
  useQuizzesForCohort: vi.fn(() => ({ data: { quizzes: [] } })),
}));
const cohorts = vi.mocked(useMyCohorts);
const requests = vi.mocked(useMyMatchRequests);
const sessions = vi.mocked(useUpcomingSessions);

function renderPage() {
  return render(
    <MemoryRouter>
      <RoleHomePage />
    </MemoryRouter>
  );
}

function setStudentData({
  cohortData = { cohorts: [] },
  requestData = { requests: [] },
  sessionData = { sessions: [], page: 1, limit: 3, total: 0 },
}: {
  cohortData?: unknown;
  requestData?: unknown;
  sessionData?: unknown;
} = {}) {
  cohorts.mockReturnValue({
    data: cohortData,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  } as never);
  requests.mockReturnValue({
    data: requestData,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  } as never);
  sessions.mockReturnValue({
    data: sessionData,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  } as never);
}

describe('RoleHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ user: { role: 'STUDENT', id: 'student-1', email: null, phone: null } });
  });

  it('shows a server-backed next class and existing learning links', () => {
    setStudentData({
      cohortData: {
        cohorts: [
          {
            cohortId: 'cohort-1',
            cohortMembershipId: 'member-1',
            format: 'ONE_TO_ONE',
            status: 'ACTIVE',
            targetGroupSize: 1,
            groupFormationWindowExpiresAt: null,
            membershipStatus: 'ACTIVE',
          },
        ],
      },
      sessionData: {
        sessions: [
          {
            id: 'session-1',
            cohortId: 'cohort-1',
            scheduledStart: new Date(Date.now() + 86400000).toISOString(),
            scheduledEnd: new Date(Date.now() + 90000000).toISOString(),
            status: 'SCHEDULED',
            isMakeup: false,
            recordingStatus: 'PENDING',
            jitsiLinkUrl: null,
            subjectName: 'Mathematics',
            tutorName: 'Tutor example',
            format: 'ONE_TO_ONE',
            memberCount: 1,
          },
        ],
        page: 1,
        limit: 3,
        total: 1,
      },
    });

    renderPage();

    expect(
      screen.getByRole('heading', { name: 'Mathematics is next on your schedule' })
    ).toBeInTheDocument();
    expect(screen.getAllByText('Mathematics').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'View schedule' })).toHaveAttribute(
      'href',
      '/student/upcoming-classes'
    );
    expect(screen.getByRole('link', { name: /Find a tutor/ })).toHaveAttribute(
      'href',
      '/student/find-tutor'
    );
    expect(sessions).toHaveBeenCalledWith({ upcoming: true, limit: 100 });
  });

  it('directs an arrangement awaiting payment to the existing payments route', () => {
    setStudentData({
      cohortData: {
        cohorts: [
          {
            cohortId: 'cohort-1',
            cohortMembershipId: 'member-1',
            format: 'ONE_TO_ONE',
            status: 'PENDING_PAYMENT',
            targetGroupSize: 1,
            groupFormationWindowExpiresAt: null,
            membershipStatus: 'PENDING_PAYMENT',
          },
        ],
      },
    });
    renderPage();
    expect(screen.getByRole('heading', { name: 'Review your payment status' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View payments/ })).toHaveAttribute(
      'href',
      '/payments'
    );
  });

  it('shows the payment action instead of a ready message during a pause', () => {
    setStudentData({ cohortData: { cohorts: [{ status: 'ACTIVE', membershipStatus: 'ACTIVE' }] } });
    vi.mocked(useNextPaymentDue).mockReturnValueOnce({
      data: { items: [{ status: 'PAUSED' }] },
    } as never);
    renderPage();
    expect(screen.getByRole('alert')).toHaveTextContent('Your classes are paused');
    expect(screen.getByRole('link', { name: 'Go to payments' })).toHaveAttribute(
      'href',
      '/payments'
    );
  });
  it('uses only current graded attempts for the average and trend', () => {
    setStudentData({ cohortData: { cohorts: [{ cohortId: 'math', membershipStatus: 'ACTIVE' }] } });
    vi.mocked(useQuizzesForCohort).mockReturnValueOnce({
      data: {
        quizzes: [
          {
            id: 'a',
            title: 'Fractions',
            myAttempt: { score: 3, total: 4, submittedAt: '2026-12-12' },
          },
          {
            id: 'b',
            title: 'Algebra',
            myAttempt: { score: 1, total: 2, submittedAt: '2026-12-11' },
          },
          {
            id: 'c',
            title: 'Pending',
            myAttempt: null,
            previousAttempts: [{ score: 0, total: 2 }],
          },
        ],
      },
    } as never);
    renderPage();
    expect(useQuizzesForCohort).toHaveBeenCalledWith('math');
    expect(screen.getByText('63%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fractions 75%' })).toBeInTheDocument();
    expect(screen.getByText('Not submitted')).toBeInTheDocument();
  });
  it('keeps the existing non-student role home placeholder unchanged', () => {
    useAuthStore.setState({ user: { role: 'PARENT', id: 'parent-1', email: null, phone: null } });
    renderPage();
    expect(screen.getByText('RoleHomePage (placeholder)')).toBeInTheDocument();
    expect(sessions).not.toHaveBeenCalled();
  });
});
