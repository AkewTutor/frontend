import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import GuardianSettingsPage from '@/pages/parent/GuardianSettingsPage';
import { useAuthStore } from '@/store/auth.store';
import type { ParentStudentRelationship, Role } from '@/types';

const mocks = vi.hoisted(() => ({
  rels: vi.fn(),
  resend: { mutate: vi.fn(), isPending: false },
  revoke: { mutate: vi.fn(), isPending: false },
  accept: { mutate: vi.fn(), isPending: false },
  invite: { mutate: vi.fn(), isPending: false },
}));

vi.mock('@/hooks/useGuardianship', () => ({
  useMyRelationships: () => mocks.rels(),
  useResendInvite: () => mocks.resend,
  useRevokeRelationship: () => mocks.revoke,
  useAcceptInvite: () => mocks.accept,
  useInviteGuardian: () => mocks.invite,
}));

const rel = (
  id: string,
  status: ParentStudentRelationship['status'],
  relationshipType?: ParentStudentRelationship['relationshipType']
): ParentStudentRelationship => ({
  id,
  studentId: 's1',
  parentId: 'p1',
  relationshipType,
  status,
  createdAt: '2026-01-05T10:00:00.000Z',
});

function setup(role: Role, relationships: ParentStudentRelationship[]) {
  useAuthStore.setState({ user: { id: 'u1', email: 'a@b.co', phone: null, role } });
  mocks.rels.mockReturnValue({ data: { relationships }, isLoading: false, isError: false });
  render(
    <MemoryRouter>
      <GuardianSettingsPage />
    </MemoryRouter>
  );
}

beforeEach(() => vi.clearAllMocks());

async function chooseRevoke() {
  const trigger = screen.getByRole('button', { name: /More options for/ });
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Revoke link' }));
}
describe('GuardianSettingsPage', () => {
  it('parent mode lists a card per relationship and resends only INVITED', () => {
    setup('PARENT', [rel('r1', 'ACTIVE'), rel('r2', 'INVITED')]);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Invited')).toBeInTheDocument();
    const resend = screen.getAllByRole('button', { name: 'Resend' });
    expect(resend).toHaveLength(1);
    fireEvent.click(resend[0]);
    expect(mocks.resend.mutate.mock.calls[0][0]).toBe('r2');
  });

  it('revoke fires only after the dialog is confirmed', async () => {
    setup('PARENT', [rel('r1', 'ACTIVE')]);
    await chooseRevoke();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(mocks.revoke.mutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm revoke' }));
    expect(mocks.revoke.mutate.mock.calls[0][0]).toBe('r1');
  });

  it('student mode shows the invite form, not revoke or resend', () => {
    setup('STUDENT', []);
    expect(screen.getByLabelText('Guardian email or phone')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /More options for/ })).toBeNull();
  });

  it('student mode shows an existing invite as status and warns before another', () => {
    setup('STUDENT', [rel('r1', 'ACTIVE'), rel('r2', 'INVITED')]);
    expect(screen.getByText('Invited')).toBeInTheDocument();
    expect(screen.queryByLabelText('Guardian email or phone')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'New invite' }));
    expect(screen.getByLabelText('Guardian email or phone')).toHaveFocus();
    expect(screen.getByText(/already have a guardian link/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resend' })).toBeNull();
  });

  it('student mode sends the invite contact', () => {
    setup('STUDENT', []);
    fireEvent.change(screen.getByLabelText('Guardian email or phone'), {
      target: { value: 'g@b.co' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(mocks.invite.mutate.mock.calls[0][0]).toEqual({ inviteContact: 'g@b.co' });
  });

  it('parent invitee of an optional-guardian invite can accept, not resend', () => {
    setup('PARENT', [rel('r1', 'INVITED', 'OPTIONAL_GUARDIAN')]);
    expect(screen.queryByRole('button', { name: 'Resend' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(mocks.accept.mutate.mock.calls[0][0]).toBe('r1');
  });

  it('student can resend its pending optional-guardian invite', () => {
    setup('STUDENT', [rel('r1', 'INVITED', 'OPTIONAL_GUARDIAN')]);
    fireEvent.click(screen.getByRole('button', { name: 'Resend' }));
    expect(mocks.resend.mutate.mock.calls[0][0]).toBe('r1');
  });
  it('identifies the selected student in confirmation and cancels without revoking', async () => {
    setup('PARENT', [{ ...rel('r1', 'ACTIVE'), studentName: 'Sara T.' }]);
    expect(screen.getByText('Sara T.')).toBeInTheDocument();
    await chooseRevoke();
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Sara T.');
    fireEvent.click(screen.getByText('Cancel'));
    expect(mocks.revoke.mutate).not.toHaveBeenCalled();
  });
  it('keeps revoked links read only', () => {
    setup('PARENT', [rel('r1', 'REVOKED')]);
    expect(screen.getByText('Revoked')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /More options for/ })).toBeNull();
  });

  it('hides unnecessary filters for matching statuses and selects the correct student', async () => {
    setup('PARENT', [
      { ...rel('r1', 'ACTIVE'), studentName: 'Alem' },
      { ...rel('r2', 'ACTIVE'), studentName: 'Sara' },
    ]);
    expect(screen.queryByLabelText('Filter student links')).toBeNull();
    fireEvent.keyDown(screen.getByRole('button', { name: 'More options for Sara' }), {
      key: 'Enter',
    });
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Revoke link' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Sara');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm revoke' }));
    expect(mocks.revoke.mutate.mock.calls[0][0]).toBe('r2');
  });
  it('lets students close a new invitation without sending and preserves the draft', () => {
    setup('STUDENT', [rel('r1', 'INVITED', 'OPTIONAL_GUARDIAN')]);
    fireEvent.click(screen.getByRole('button', { name: 'New invite' }));
    expect(screen.getByText(/use resend below/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Guardian email or phone'), {
      target: { value: 'guardian@example.test' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByLabelText('Guardian email or phone')).toBeNull();
    expect(mocks.invite.mutate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'New invite' }));
    expect(screen.getByLabelText('Guardian email or phone')).toHaveValue('guardian@example.test');
  });
  it('filters student links while retaining the correct invitation action', () => {
    setup('PARENT', [rel('r1', 'ACTIVE'), rel('r2', 'INVITED', 'OPTIONAL_GUARDIAN')]);
    fireEvent.change(screen.getByLabelText('Filter student links'), {
      target: { value: 'Invited' },
    });
    expect(screen.queryByText('Active')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(mocks.accept.mutate.mock.calls[0][0]).toBe('r2');
    fireEvent.change(screen.getByLabelText('Filter student links'), { target: { value: 'All' } });
    expect(screen.getByText('Active')).toBeInTheDocument();
  });
});
