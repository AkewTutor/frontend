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

function renderPage() {
  vi.mocked(useSession).mockReturnValue({
    isLoading: false,
    isError: false,
    data: {
      jitsiLinkUrl: null,
      scheduledStart: new Date(Date.now() + 1800000).toISOString(),
      scheduledEnd: new Date(Date.now() + 9000000).toISOString(),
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

const submit = () => fireEvent.click(screen.getByRole('button', { name: /Save Jitsi link/i }));

describe('ConductClassPage link validation', () => {
  beforeEach(() => provideLink.mockClear());

  it('shows a message and sends nothing when the link is not a web address', () => {
    renderPage();
    fireEvent.change(screen.getByLabelText('Jitsi Link'), { target: { value: 'not a link' } });
    submit();
    expect(screen.getByRole('alert')).toHaveTextContent(/full link starting with https/i);
    expect(provideLink).not.toHaveBeenCalled();
  });

  it('rejects non-web schemes', () => {
    renderPage();
    fireEvent.change(screen.getByLabelText('Jitsi Link'), {
      target: { value: 'javascript:alert(1)' },
    });
    submit();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(provideLink).not.toHaveBeenCalled();
  });

  it('sends a valid link and clears the message once the tutor edits the field', () => {
    renderPage();
    const input = screen.getByLabelText('Jitsi Link');
    fireEvent.change(input, { target: { value: 'oops' } });
    submit();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'https://meet.jit.si/akewtest-1' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    submit();
    expect(provideLink).toHaveBeenCalledWith(
      { sessionId: 's1', jitsiLinkUrl: 'https://meet.jit.si/akewtest-1' },
      expect.objectContaining({ onSuccess: expect.any(Function), onError: expect.any(Function) })
    );
  });

  it('"Create a room for me" fills in a valid meet.jit.si link that can be saved', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /Create a room for me/i }));
    const value = (screen.getByLabelText('Jitsi Link') as HTMLInputElement).value;
    expect(value).toMatch(/^https:\/\/meet\.jit\.si\/AKEWTutor-/);
    submit();
    expect(provideLink).toHaveBeenCalledWith(
      { sessionId: 's1', jitsiLinkUrl: value },
      expect.anything()
    );
  });
});
