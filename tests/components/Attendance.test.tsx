import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AttendancePrompts from '@/components/class-delivery/AttendancePrompts';
import TutorAttendanceSection from '@/components/class-delivery/TutorAttendanceSection';
import AttendanceQueue from '@/components/class-delivery/AttendanceQueue';
import * as hooks from '@/hooks/useAttendance';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/hooks/useAttendance', async () => {
  const actual =
    await vi.importActual<typeof import('@/hooks/useAttendance')>('@/hooks/useAttendance');
  return {
    ...actual,
    usePendingAttendance: vi.fn(),
    useSubmitStudentReport: vi.fn(),
    useMyAttendance: vi.fn(),
    useSubmitTutorReport: vi.fn(),
    useDisputeAttendance: vi.fn(),
    useAttendanceQueue: vi.fn(),
    useAdminResolveAttendance: vi.fn(),
  };
});

const mutation = () => ({ mutate: vi.fn(), isPending: false });
const iso = (h: number) => new Date(Date.now() + h * 3600000).toISOString();

beforeEach(() => vi.clearAllMocks());

describe('AttendancePrompts', () => {
  it('shows nothing when there is nothing pending', () => {
    vi.mocked(hooks.usePendingAttendance).mockReturnValue({ data: { sessions: [] } } as never);
    vi.mocked(hooks.useSubmitStudentReport).mockReturnValue(mutation() as never);
    const { container } = render(<AttendancePrompts />);
    expect(container).toBeEmptyDOMElement();
  });

  it('sends the chosen answer with the student id', () => {
    const m = mutation();
    vi.mocked(hooks.usePendingAttendance).mockReturnValue({
      data: {
        sessions: [
          {
            id: 's1',
            scheduledStart: iso(-3),
            scheduledEnd: iso(-1),
            subjectName: 'Maths',
            studentId: 'st1',
          },
        ],
      },
    } as never);
    vi.mocked(hooks.useSubmitStudentReport).mockReturnValue(m as never);
    render(<AttendancePrompts />);
    fireEvent.click(screen.getByRole('button', { name: /tutor did not show up/i }));
    expect(m.mutate).toHaveBeenCalledWith(
      { sessionId: 's1', answer: 'TUTOR_NO_SHOW', studentId: 'st1' },
      expect.any(Object)
    );
  });
});

describe('TutorAttendanceSection', () => {
  const info = {
    sessionId: 's1',
    state: 'OPEN',
    resolution: null,
    ended: true,
    answerDeadline: iso(20),
    canAnswer: true,
    canDispute: false,
    myAnswer: null,
    roster: [{ studentId: 'st1', name: 'Sara', roll: null }],
  };

  it('submits HELD with duration and the roll', () => {
    const m = mutation();
    vi.mocked(hooks.useMyAttendance).mockReturnValue({ data: info } as never);
    vi.mocked(hooks.useSubmitTutorReport).mockReturnValue(m as never);
    vi.mocked(hooks.useDisputeAttendance).mockReturnValue(mutation() as never);
    render(<TutorAttendanceSection sessionId="s1" plannedMinutes={120} />);
    fireEvent.click(screen.getByLabelText('Sara'));
    fireEvent.click(screen.getByRole('button', { name: /submit answer/i }));
    expect(m.mutate).toHaveBeenCalledWith(
      { answer: 'HELD', durationMinutes: 120, roll: [{ studentId: 'st1', present: false }] },
      expect.any(Object)
    );
  });

  it('requires a reason when the class was not held', () => {
    const m = mutation();
    vi.mocked(hooks.useMyAttendance).mockReturnValue({ data: info } as never);
    vi.mocked(hooks.useSubmitTutorReport).mockReturnValue(m as never);
    vi.mocked(hooks.useDisputeAttendance).mockReturnValue(mutation() as never);
    render(<TutorAttendanceSection sessionId="s1" plannedMinutes={120} />);
    fireEvent.click(screen.getByLabelText(/not held/i));
    fireEvent.click(screen.getByRole('button', { name: /submit answer/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/reason is required/i);
    expect(m.mutate).not.toHaveBeenCalled();
  });

  it('offers a dispute on a decided class', () => {
    vi.mocked(hooks.useMyAttendance).mockReturnValue({
      data: {
        ...info,
        state: 'RESOLVED',
        resolution: 'NO_LINK',
        canAnswer: false,
        canDispute: true,
      },
    } as never);
    vi.mocked(hooks.useSubmitTutorReport).mockReturnValue(mutation() as never);
    vi.mocked(hooks.useDisputeAttendance).mockReturnValue(mutation() as never);
    render(<TutorAttendanceSection sessionId="s1" plannedMinutes={120} />);
    expect(screen.getByText(/No class link was submitted/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /i disagree/i })).toBeInTheDocument();
  });
});

describe('AttendanceQueue', () => {
  const item = {
    sessionId: 's1',
    scheduledStart: iso(-3),
    scheduledEnd: iso(-1),
    status: 'SCHEDULED',
    subjectName: 'Maths',
    format: 'ONE_TO_ONE',
    tutorName: 'Tutor One',
    hasLink: true,
    hasRecording: false,
    state: 'NEEDS_REVIEW',
    reviewReason: 'ROLL_ABSENT_BUT_STUDENT_ATTENDED',
    resolution: null,
    disputeReason: null,
    actualDurationMinutes: 60,
    joins: [],
    answers: [],
  };

  it('needs a note before deciding, then sends the decision', () => {
    const m = mutation();
    vi.mocked(hooks.useAttendanceQueue).mockReturnValue({
      data: { items: [item], page: 1, limit: 10, total: 1 },
    } as never);
    vi.mocked(hooks.useAdminResolveAttendance).mockReturnValue(m as never);
    render(<AttendanceQueue />);
    expect(
      screen.getByText(/Tutor marked the student absent, student says attended/)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /tutor miss/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/short note/i);
    expect(m.mutate).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Decision note'), { target: { value: 'Checked' } });
    fireEvent.click(screen.getByRole('button', { name: /tutor miss/i }));
    expect(m.mutate).toHaveBeenCalledWith(
      { sessionId: 's1', outcome: 'TUTOR_MISS', note: 'Checked' },
      expect.any(Object)
    );
  });
});
