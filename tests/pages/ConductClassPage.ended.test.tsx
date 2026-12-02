import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ConductClassPage from '@/pages/tutor/ConductClassPage';
import { useSession } from '@/hooks/useSessions';

vi.mock('@/components/class-delivery/TutorAttendanceSection', () => ({ default: () => null }));
vi.mock('@/hooks/useSessions', () => ({
  useSession: vi.fn(),
  useProvideLink: () => ({ mutate: vi.fn(), isPending: false }),
  useMarkCompleted: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/hooks/useRecordings', () => ({
  useUploadRecording: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/hooks/useRecordingConsent', () => ({ useConsentStatus: vi.fn() }));

const mockUseSession = vi.mocked(useSession);
const hour = 3_600_000;

function renderWith(jitsiLinkUrl: string | null) {
  mockUseSession.mockReturnValue({
    isLoading: false,
    isError: false,
    data: {
      jitsiLinkUrl,
      scheduledStart: new Date(Date.now() - 3 * hour).toISOString(),
      scheduledEnd: new Date(Date.now() - hour).toISOString(),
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

describe('ConductClassPage, ended class', () => {
  it('without a link shows a notice, no form and no complete button', () => {
    renderWith(null);
    expect(screen.getByRole('alert')).toHaveTextContent(/No link was submitted/i);
    expect(screen.queryByRole('button', { name: /Save Jitsi link/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Mark session completed/i })
    ).not.toBeInTheDocument();
  });

  it('with a link enables Mark session completed', () => {
    renderWith('https://meet.jit.si/x');
    expect(screen.getByRole('button', { name: /Mark session completed/i })).toBeEnabled();
  });
});
