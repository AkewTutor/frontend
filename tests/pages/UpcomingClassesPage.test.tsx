import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import UpcomingClassesPage from '@/pages/student/UpcomingClassesPage';
import { useUpcomingSessions } from '@/hooks/useSessions';
import { useMyRelationships } from '@/hooks/useGuardianship';
import { useAuthStore } from '@/store/auth.store';
import { ROUTES } from '@/constants';

vi.mock('@/components/payments/PaymentDueBanner', () => ({ default: () => null }));
vi.mock('@/components/class-delivery/AttendancePrompts', () => ({ default: () => null }));
vi.mock('@/hooks/useSessions', () => ({
  useUpcomingSessions: vi.fn(),
}));
vi.mock('@/hooks/useGuardianship', () => ({ useMyRelationships: vi.fn() }));

const mockUseUpcomingSessions = vi.mocked(useUpcomingSessions);

function renderPage(search = '') {
  return render(
    <MemoryRouter initialEntries={[`${ROUTES.STUDENT_UPCOMING_CLASSES}${search}`]}>
      <Routes>
        <Route path={ROUTES.STUDENT_UPCOMING_CLASSES} element={<UpcomingClassesPage />} />
        <Route path="/student/class-outcome/:sessionId" element={<h1>Class outcome</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('UpcomingClassesPage', () => {
  it('redirects earlier attendance notification links to the separate outcome page', () => {
    useAuthStore.setState({ user: { role: 'PARENT', id: 'u1', email: null, phone: null } });
    renderPage('?attendance=session-1');
    expect(screen.getByRole('heading', { name: 'Class outcome' })).toBeInTheDocument();
  });

  it('opens the first active student from the sidebar and lets the parent switch students', () => {
    useAuthStore.setState({ user: { role: 'PARENT', id: 'u1', email: null, phone: null } });
    vi.mocked(useMyRelationships).mockReturnValue({
      data: {
        relationships: [
          { id: 'r0', studentId: 's0', status: 'INVITED' },
          { id: 'r1', studentId: 's1', status: 'ACTIVE' },
          { id: 'r2', studentId: 's2', status: 'ACTIVE' },
        ],
      },
    } as never);

    mockUseUpcomingSessions.mockReturnValue({ isLoading: false, data: { sessions: [] } } as never);
    renderPage();
    expect(screen.getByText('No classes scheduled yet')).toBeInTheDocument();
    expect(mockUseUpcomingSessions).toHaveBeenLastCalledWith(
      expect.objectContaining({ studentId: 's1' })
    );
    const selector = screen.getByRole('combobox', { name: 'Student' });
    expect(selector).toHaveValue('s1');
    expect(screen.getAllByRole('option')).toHaveLength(2);
    fireEvent.change(selector, { target: { value: 's2' } });
    expect(mockUseUpcomingSessions).toHaveBeenLastCalledWith(
      expect.objectContaining({ studentId: 's2' })
    );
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
    expect(screen.getByRole('heading', { name: 'Keep your learning moving.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your learning tools' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Learning library/ })).toHaveAttribute(
      'href',
      '/library'
    );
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
