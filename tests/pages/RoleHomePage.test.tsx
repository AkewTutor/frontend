import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RoleHomePage from '@/pages/RoleHomePage';
import { useMyCohorts } from '@/hooks/useCohort';
import { useMyMatchRequests } from '@/hooks/useMatching';
import { useUpcomingSessions } from '@/hooks/useSessions';
import { useAuthStore } from '@/store/auth.store';

vi.mock('@/components/payments/PaymentDueBanner', () => ({ default: () => null }));
vi.mock('@/components/class-delivery/AttendancePrompts', () => ({ default: () => null }));
vi.mock('@/hooks/useCohort', () => ({ useMyCohorts: vi.fn() }));
vi.mock('@/hooks/useMatching', () => ({ useMyMatchRequests: vi.fn() }));
vi.mock('@/hooks/useSessions', () => ({ useUpcomingSessions: vi.fn() }));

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
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View schedule' })).toHaveAttribute(
      'href',
      '/student/upcoming-classes'
    );
    expect(screen.getByRole('link', { name: /Find a tutor/ })).toHaveAttribute(
      'href',
      '/student/find-tutor'
    );
    expect(sessions).toHaveBeenCalledWith({ upcoming: true, limit: 3 });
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

  it('keeps the existing non-student role home placeholder unchanged', () => {
    useAuthStore.setState({ user: { role: 'PARENT', id: 'parent-1', email: null, phone: null } });
    renderPage();
    expect(screen.getByText('RoleHomePage (placeholder)')).toBeInTheDocument();
    expect(sessions).not.toHaveBeenCalled();
  });
});
