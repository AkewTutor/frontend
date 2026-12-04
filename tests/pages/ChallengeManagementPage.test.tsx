import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ChallengeManagementPage from '@/pages/admin/ChallengeManagementPage';
import type { AdminChallenge } from '@/hooks/useChallenges';

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  toggle: { mutate: vi.fn(), isPending: false },
}));

vi.mock('@/hooks/useChallenges', () => ({
  useAdminChallenges: () => mocks.list(),
  useToggleChallenge: () => mocks.toggle,
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const challenge: AdminChallenge = {
  id: 'c1',
  title: 'Weekly Classes',
  description: 'Attend 3 classes this week.',
  period: 'WEEKLY',
  startsAt: '2026-11-30T00:00:00.000Z',
  endsAt: '2026-12-06T23:59:59.999Z',
  targetValue: 3,
  isActive: true,
};

function setup(challenges: AdminChallenge[] = [challenge]) {
  mocks.list.mockReturnValue({ data: { challenges }, isLoading: false, isError: false });
  render(<ChallengeManagementPage />);
}

describe('ChallengeManagementPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists built-in challenges with no create form', () => {
    setup();
    expect(screen.getByText('Weekly Classes')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /create/i })).not.toBeInTheDocument();
  });

  it('deactivates an active challenge', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Deactivate Weekly Classes' }));
    expect(mocks.toggle.mutate).toHaveBeenCalledWith(
      { challengeId: 'c1', isActive: false },
      expect.any(Object)
    );
  });

  it('activates an inactive challenge', () => {
    setup([{ ...challenge, isActive: false }]);
    fireEvent.click(screen.getByRole('button', { name: 'Activate Weekly Classes' }));
    expect(mocks.toggle.mutate).toHaveBeenCalledWith(
      { challengeId: 'c1', isActive: true },
      expect.any(Object)
    );
  });

  it('shows an error when the list cannot load', () => {
    mocks.list.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<ChallengeManagementPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load challenges.');
  });
});
