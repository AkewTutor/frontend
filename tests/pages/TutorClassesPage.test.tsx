import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TutorClassesPage from '@/pages/tutor/TutorClassesPage';
import { useUpcomingSessions } from '@/hooks/useSessions';

vi.mock('@/hooks/useSessions', () => ({ useUpcomingSessions: vi.fn() }));
const mockUse = vi.mocked(useUpcomingSessions);

const make = (id: string, startOffsetH: number, over: Record<string, unknown> = {}) => ({
  id,
  cohortId: 'c1',
  scheduledStart: new Date(Date.now() + startOffsetH * 3600000).toISOString(),
  scheduledEnd: new Date(Date.now() + (startOffsetH + 2) * 3600000).toISOString(),
  status: 'SCHEDULED',
  isMakeup: false,
  recordingStatus: 'PENDING',
  subjectName: 'Mathematics',
  format: 'ONE_TO_ONE',
  jitsiLinkUrl: null,
  ...over,
});

function renderPage() {
  return render(
    <MemoryRouter>
      <TutorClassesPage />
    </MemoryRouter>
  );
}

describe('TutorClassesPage', () => {
  it('separates ended-but-open classes from upcoming ones and links to the conduct page', () => {
    mockUse.mockReturnValue({
      isLoading: false,
      data: {
        sessions: [
          make('past-1', -5),
          make('soon-1', 0.5, { jitsiLinkUrl: 'https://meet.jit.si/x' }),
          make('done-1', -30, { status: 'COMPLETED' }),
        ],
        page: 1,
        limit: 100,
        total: 3,
      },
    } as never);
    renderPage();

    expect(screen.getByText('Needs your attention')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open to mark complete' })).toHaveAttribute(
      'href',
      '/tutor/conduct-class/past-1'
    );
    expect(screen.getAllByRole('link', { name: 'Open class' })[0]).toHaveAttribute(
      'href',
      '/tutor/conduct-class/soon-1'
    );
    expect(screen.getByText('Link shared')).toBeInTheDocument();
    const history = within(screen.getByRole('region', { name: 'Class history' }));
    expect(history.getByRole('link', { name: 'Open class' })).toHaveAttribute(
      'href',
      '/tutor/conduct-class/done-1'
    );
    expect(history.getByRole('link', { name: 'Assessments' })).toHaveAttribute(
      'href',
      '/tutor/assessments/c1'
    );
  });

  it('shows an empty state when there are no classes', () => {
    mockUse.mockReturnValue({
      isLoading: false,
      data: { sessions: [], page: 1, limit: 100, total: 0 },
    } as never);
    renderPage();
    expect(screen.getByText(/No classes yet/)).toBeInTheDocument();
  });
});
