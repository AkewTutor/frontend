import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import RescheduleForm from '@/components/class-delivery/RescheduleForm';
import { useRequestReschedule } from '@/hooks/useReschedule';

vi.mock('@/hooks/useReschedule');

const mutate = vi.fn();
const session = {
  id: 'sess-1',
  scheduledStart: new Date(Date.now() + 5 * 86400000).toISOString(),
};

function mockHook(error: unknown = null) {
  vi.mocked(useRequestReschedule).mockReturnValue({
    mutate,
    data: undefined,
    error,
    isPending: false,
    isSuccess: false,
  } as never);
}

const renderForm = () =>
  render(
    <BrowserRouter>
      <RescheduleForm session={session} />
    </BrowserRouter>
  );

describe('RescheduleForm error and validation UX', () => {
  beforeEach(() => {
    mutate.mockClear();
  });

  it('shows the server message in a red alert next to the field, with a hint for availability errors', () => {
    mockHook({
      response: { data: { message: "Requested time is outside the tutor's availability" } },
    });
    renderForm();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent("Requested time is outside the tutor's availability");
    expect(alert).toHaveTextContent(/Try another day or hour/);
    expect(screen.getByTestId('datetime-input')).toHaveAttribute('aria-invalid', 'true');
  });

  it('blocks a time in the past without calling the API', () => {
    mockHook();
    renderForm();
    fireEvent.change(screen.getByTestId('datetime-input'), {
      target: { value: '2020-01-01T10:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Request Reschedule/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Pick a time in the future.');
    expect(mutate).not.toHaveBeenCalled();
  });

  it('clears the message when the time is edited and sends a future time', () => {
    mockHook();
    renderForm();
    const input = screen.getByTestId('datetime-input');
    fireEvent.change(input, { target: { value: '2020-01-01T10:00' } });
    fireEvent.click(screen.getByRole('button', { name: /Request Reschedule/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    const future = new Date(Date.now() + 7 * 86400000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const value = `${future.getFullYear()}-${pad(future.getMonth() + 1)}-${pad(future.getDate())}T10:00`;
    fireEvent.change(input, { target: { value } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Request Reschedule/i }));
    expect(mutate).toHaveBeenCalled();
  });
});
