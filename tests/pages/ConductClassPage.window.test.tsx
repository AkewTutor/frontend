import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ConductClassPage from '@/pages/tutor/ConductClassPage';
import { useSession } from '@/hooks/useSessions';

const provideLink = vi.fn();
vi.mock('@/components/class-delivery/TutorAttendanceSection', () => ({ default: () => null }));
vi.mock('@/hooks/useSessions', () => ({
  useSession: vi.fn(),
  useProvideLink: () => ({ mutate: provideLink, isPending: false }),
  useMarkCompleted: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/hooks/useRecordings', () => ({
  useUploadRecording: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const MIN = 60_000;
function renderAt(startInMin: number, jitsiLinkUrl: string | null) {
  vi.mocked(useSession).mockReturnValue({
    isLoading: false,
    isError: false,
    data: {
      jitsiLinkUrl,
      scheduledStart: new Date(Date.now() + startInMin * MIN).toISOString(),
      scheduledEnd: new Date(Date.now() + (startInMin + 120) * MIN).toISOString(),
      recordingStatus: 'PENDING',
    },
  } as never);
  return render(
    <MemoryRouter initialEntries={['/tutor/conduct-class/s1']}>
      <Routes>
        <Route path="/tutor/conduct-class/:sessionId" element={<ConductClassPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ConductClassPage link window', () => {
  beforeEach(() => provideLink.mockClear());

  it('locks the form and explains when more than 30 minutes remain', () => {
    renderAt(90, null);
    expect(screen.getByLabelText('Jitsi Link')).toBeDisabled();
    expect(screen.getByRole('button', { name: /Save Jitsi link/i })).toBeDisabled();
    expect(screen.getByText(/30 minutes before the class starts/i)).toBeInTheDocument();
  });

  it('enables the form inside the window', () => {
    renderAt(20, null);
    expect(screen.getByLabelText('Jitsi Link')).toBeEnabled();
  });

  it('offers Change link inside the window and saves the new link', () => {
    renderAt(20, 'https://meet.jit.si/old');
    fireEvent.click(screen.getByRole('button', { name: /Change link/i }));
    fireEvent.change(screen.getByLabelText('Jitsi Link'), {
      target: { value: 'https://meet.jit.si/new' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Jitsi link/i }));
    expect(provideLink).toHaveBeenCalledWith(
      { sessionId: 's1', jitsiLinkUrl: 'https://meet.jit.si/new' },
      expect.anything()
    );
  });

  it('hides Change link once the class has started or before the window opens', () => {
    const { unmount } = renderAt(-5, 'https://meet.jit.si/old');
    expect(screen.queryByRole('button', { name: /Change link/i })).toBeNull();
    unmount();
    renderAt(90, 'https://meet.jit.si/old');
    expect(screen.queryByRole('button', { name: /Change link/i })).toBeNull();
  });
});
