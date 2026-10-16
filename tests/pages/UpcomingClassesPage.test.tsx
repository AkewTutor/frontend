import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import UpcomingClassesPage from '@/pages/student/UpcomingClassesPage';
import { useUpcomingSessions } from '@/hooks/useSessions';
import { useAuthStore } from '@/store/auth.store';

vi.mock('@/components/class-delivery/AttendancePrompts', () => ({ default: () => null }));
vi.mock('@/components/class-delivery/StudentAttendanceFocus', () => ({ default: () => null }));
vi.mock('@/hooks/useSessions', () => ({
  useUpcomingSessions: vi.fn(),
}));

const mockUseUpcomingSessions = vi.mocked(useUpcomingSessions);

function renderPage(search = '') {
  return render(
    <MemoryRouter initialEntries={[`/upcoming-classes${search}`]}>
      <Routes>
        <Route path="/upcoming-classes" element={<UpcomingClassesPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('UpcomingClassesPage', () => {
  it('Parent needs studentId (show EmptyState if missing)', () => {
    useAuthStore.setState({ user: { role: 'PARENT', id: 'u1', email: null, phone: null } });
    const { unmount } = renderPage('');
    expect(screen.getByText('Please select a student')).toBeInTheDocument();
    unmount();

    mockUseUpcomingSessions.mockReturnValue({ isLoading: false, data: { sessions: [] } } as never);
    renderPage('?studentId=s1');
    expect(screen.getByText('No classes scheduled yet')).toBeInTheDocument();
  });

  it('asks the API for upcoming sessions only and groups them under day headings', () => {
    useAuthStore.setState({ user: { role: 'STUDENT', id: 'u1', email: null, phone: null } });
    const start = new Date(Date.now() + 5 * 86400000);
    mockUseUpcomingSessions.mockReturnValue({
      isLoading: false,
      data: {
        sessions: [
          {
            id: 'a',
            cohortId: 'c1',
            scheduledStart: start.toISOString(),
            scheduledEnd: new Date(start.getTime() + 3600000).toISOString(),
            status: 'SCHEDULED',
            isMakeup: false,
            recordingStatus: 'PENDING',
            subjectName: 'Mathematics',
            tutorName: 'Abel',
            format: 'ONE_TO_ONE',
          },
        ],
        page: 1,
        limit: 50,
        total: 1,
      },
    } as never);
    renderPage('');
    expect(mockUseUpcomingSessions).toHaveBeenCalledWith(
      expect.objectContaining({ upcoming: true })
    );
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('Next class')).toBeInTheDocument();
  });

  it('shows the API error message (e.g. account on hold) instead of an empty list', () => {
    useAuthStore.setState({ user: { role: 'STUDENT', id: 'u1', email: null, phone: null } });
    mockUseUpcomingSessions.mockReturnValue({
      isLoading: false,
      isError: true,
      error: { response: { data: { message: 'Account on hold' } } },
    } as never);
    renderPage('');
    expect(screen.getByText('Account on hold')).toBeInTheDocument();
  });
});
