import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SessionCard, { type SessionCardData } from '@/components/class-delivery/SessionCard';
import type { ScheduledSession } from '@/types';

const defaultSession: ScheduledSession = {
  id: 's1',
  cohortId: 'c1',
  scheduledStart: new Date(Date.now() + 86400000).toISOString(),
  scheduledEnd: new Date(Date.now() + 90000000).toISOString(),
  jitsiLinkUrl: null,
  jitsiLinkSentAt: null,
  status: 'SCHEDULED',
  isMakeup: false,
  makeupForSessionId: null,
  recordingStatus: 'PENDING',
};

function renderCard(session: Partial<SessionCardData>) {
  return render(
    <BrowserRouter>
      <SessionCard session={{ ...defaultSession, ...session }} />
    </BrowserRouter>
  );
}

describe('SessionCard', () => {
  it('"Join" disabled until jitsiLinkUrl is non-null', () => {
    renderCard({ jitsiLinkUrl: null });
    expect(screen.getByRole('button', { name: /join/i })).toBeDisabled();
  });

  it('"Join" enabled once a link exists, with no separate time-window check', () => {
    renderCard({
      jitsiLinkUrl: 'https://jitsi',
      scheduledStart: new Date(Date.now() + 864000000).toISOString(),
    });
    expect(screen.getByRole('button', { name: /join/i })).toBeEnabled();
  });

  it('"Request reschedule" link hidden once status is COMPLETED/MISSED', () => {
    const { unmount } = renderCard({ status: 'COMPLETED' });
    expect(screen.queryByText(/request reschedule/i)).not.toBeInTheDocument();
    unmount();

    const { unmount: u2 } = renderCard({ status: 'MISSED' });
    expect(screen.queryByText(/request reschedule/i)).not.toBeInTheDocument();
    u2();

    renderCard({ status: 'SCHEDULED' });
    expect(screen.getByText(/request reschedule/i)).toBeInTheDocument();
  });

  it('shows subject, tutor and the format instead of the cohort id', () => {
    renderCard({ subjectName: 'Mathematics', tutorName: 'Abel', format: 'ONE_TO_ONE' });
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText(/with Abel/)).toBeInTheDocument();
    expect(screen.getByText('1-to-1')).toBeInTheDocument();
    expect(screen.queryByText('c1')).not.toBeInTheDocument();
  });

  it('falls back to "your tutor" when the tutor has no display name', () => {
    renderCard({ subjectName: 'Physics', tutorName: null });
    expect(screen.getByText(/with your tutor/)).toBeInTheDocument();
  });

  it('group classes show the head count and no reschedule link', () => {
    renderCard({ format: 'ONE_TO_THREE', memberCount: 2 });
    expect(screen.getByText('1-to-3 group · 2 enrolled')).toBeInTheDocument();
    expect(screen.queryByText(/^request reschedule$/i)).not.toBeInTheDocument();
  });

  it('hides the reschedule link under 12 hours before class', () => {
    renderCard({
      scheduledStart: new Date(Date.now() + 3 * 3600000).toISOString(),
      scheduledEnd: new Date(Date.now() + 5 * 3600000).toISOString(),
    });
    expect(screen.queryByText(/^request reschedule$/i)).not.toBeInTheDocument();
  });

  it('explains the missing link and hides the recording badge on a scheduled class', () => {
    renderCard({ jitsiLinkUrl: null, recordingStatus: 'PENDING' });
    expect(screen.getByText(/tutor will share the class link/i)).toBeInTheDocument();
    expect(screen.queryByText('Pending')).not.toBeInTheDocument();
  });

  it('flags a class that is in progress', () => {
    renderCard({
      scheduledStart: new Date(Date.now() - 600000).toISOString(),
      scheduledEnd: new Date(Date.now() + 3000000).toISOString(),
    });
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });
});
