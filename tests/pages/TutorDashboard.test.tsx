import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RoleHomePage from '@/pages/RoleHomePage';
import { useAuthStore } from '@/store/auth.store';

const reads = vi.hoisted(() => ({
  profile: vi.fn(),
  sessions: vi.fn(),
  attendance: vi.fn(),
  earnings: vi.fn(),
  availability: vi.fn(),
}));
vi.mock('@/hooks/useTutorProfile', () => ({ useMyTutorProfile: reads.profile }));
vi.mock('@/hooks/useSessions', () => ({ useUpcomingSessions: reads.sessions }));
vi.mock('@/hooks/useAttendance', () => ({ usePendingAttendance: reads.attendance }));
vi.mock('@/hooks/useEarnings', () => ({ useMyEarnings: reads.earnings }));
vi.mock('@/hooks/useAvailability', () => ({ useMyAvailability: reads.availability }));

const lesson = {
  id: 'class-1',
  cohortId: 'group-1',
  subjectName: 'Physics',
  format: 'ONE_TO_THREE',
  memberCount: 2,
  scheduledStart: '2027-02-03T08:00:00Z',
  scheduledEnd: '2027-02-03T09:00:00Z',
};
function show() {
  render(
    <MemoryRouter initialEntries={['/tutor']}>
      <RoleHomePage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: { id: 'tutor', email: null, phone: null, role: 'TUTOR' } });
  reads.profile.mockReturnValue({ data: { verificationStatus: 'VERIFIED' } });
  reads.sessions.mockImplementation(({ upcoming }) => ({
    data: upcoming ? { sessions: [lesson], total: 12 } : { sessions: [], total: 35 },
  }));
  reads.attendance.mockReturnValue({ data: { sessions: [] } });
  reads.earnings.mockReturnValue({
    data: { upcomingPayout: { estimatedTotal: '1234.50', expectedDate: '2027-02-01T00:00:00Z' } },
  });
  reads.availability.mockReturnValue({
    data: {
      slots: [
        {
          id: 's1',
          dayOfWeek: 1,
          isRecurring: true,
          startTime: '2027-02-01T22:00:00Z',
          endTime: '2027-02-01T23:00:00Z',
        },
      ],
    },
  });
});
describe('Teaching overview', () => {
  it('uses server totals and links to class and cohort controls', () => {
    show();
    expect(reads.sessions).toHaveBeenCalledWith({ upcoming: true, limit: 100 });
    expect(reads.sessions).toHaveBeenCalledWith({ status: 'COMPLETED', limit: 1 });
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('35')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open class' })).toHaveAttribute(
      'href',
      '/tutor/conduct-class/class-1'
    );
    expect(screen.getByRole('link', { name: 'Assessments' })).toHaveAttribute(
      'href',
      '/tutor/assessments/group-1'
    );
    expect(screen.getByRole('link', { name: 'View schedule' })).toHaveAttribute(
      'href',
      '/tutor/classes'
    );
    expect(screen.getByText('Class link not shared yet')).toBeInTheDocument();
    expect(screen.getByText('1,234.50 ETB')).toBeInTheDocument();
    expect(screen.getByText('Every Tue')).toBeInTheDocument();
  });
  it('sends pending reports to the correct past class', () => {
    reads.attendance.mockReturnValue({
      data: { sessions: [{ ...lesson, id: 'past', subjectName: 'Biology' }] },
    });
    show();
    expect(screen.getByRole('link', { name: /Biology/ })).toHaveAttribute(
      'href',
      '/tutor/conduct-class/past'
    );
  });
  it('shows verification recovery when there are no classes', () => {
    reads.sessions.mockReturnValue({ data: { sessions: [], total: 0 } });
    reads.profile.mockReturnValue({ data: { verificationStatus: 'REJECTED' } });
    show();
    expect(screen.getByRole('link', { name: 'Review profile' })).toHaveAttribute(
      'href',
      '/tutor/profile'
    );
    expect(screen.queryByText('Open class')).toBeNull();
  });
  it('keeps pending status separate from payout and class state', () => {
    reads.sessions.mockReturnValue({ data: { sessions: [], total: 0 } });
    reads.profile.mockReturnValue({ data: { verificationStatus: 'PENDING' } });
    reads.earnings.mockReturnValue({ data: { earnings: [] } });
    show();
    expect(screen.getByText('Verification pending')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Set availability' })).toHaveAttribute(
      'href',
      '/tutor/availability'
    );
    expect(screen.getByText('No payout estimate available.')).toBeInTheDocument();
  });
  it('retries failed earnings without replacing the schedule', () => {
    const refetch = vi.fn();
    reads.earnings.mockReturnValue({ isError: true, refetch });
    show();
    fireEvent.click(screen.getByText('Try again'));
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: 'Schedule' })).toBeInTheDocument();
  });
  it('does not show an empty schedule while loading', () => {
    reads.sessions.mockReturnValue({ isLoading: true });
    show();
    expect(screen.getByText('Loading classes...')).toBeInTheDocument();
    expect(screen.queryByText('No upcoming classes')).toBeNull();
  });
});
