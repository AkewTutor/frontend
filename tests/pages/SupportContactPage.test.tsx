import { fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import SupportContactPage from '@/pages/SupportContactPage';
import { useSupportContact } from '@/hooks/useComplaints';
import { RouterProvider, createMemoryRouter, Outlet } from 'react-router-dom';
import router from '@/routes';
import { useAuthStore } from '@/store/auth.store';

vi.mock('@/hooks/useComplaints');
vi.mock('@/components/layouts/PublicLayout', () => ({
  default: () => (
    <main aria-label="Public layout">
      <Outlet />
    </main>
  ),
}));
vi.mock('@/components/layouts/DashboardLayout', () => ({
  default: () => (
    <main aria-label="Dashboard layout">
      <Outlet />
    </main>
  ),
}));

const contact = {
  phone: '+251911000000',
  telegramHandle: '@akewtutor_support',
  hours: 'Mon-Fri, 9:00-17:00 EAT',
};

const mockHook = (state: { data?: typeof contact; isLoading?: boolean; error?: Error | null }) =>
  vi.mocked(useSupportContact).mockReturnValue({
    data: state.data,
    isLoading: state.isLoading ?? false,
    error: state.error ?? null,
  } as never);

const renderPage = () => render(createElement(SupportContactPage));

describe('SupportContactPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ token: null, user: null });
  });

  it.each([false, true])('opens Support directly when signed in is %s', async (signedIn) => {
    mockHook({ data: contact });
    if (signedIn) {
      useAuthStore.setState({
        token: 'test-token',
        user: { id: 'student-1', role: 'STUDENT', email: null, phone: null },
      });
    }
    const memoryRouter = createMemoryRouter(router.routes, { initialEntries: ['/support'] });
    render(<RouterProvider router={memoryRouter} />);

    expect(await screen.findByRole('heading', { name: 'Contact support' })).toBeInTheDocument();
    expect(
      screen.getByRole('main', { name: signedIn ? 'Dashboard layout' : 'Public layout' })
    ).toBeInTheDocument();
    expect(memoryRouter.state.location.pathname).toBe('/support');
  });

  it('Renders static content, no submit action anywhere on the page', () => {
    mockHook({ data: contact });
    const { container } = renderPage();

    expect(container.querySelector('form')).toBeNull();
    expect(container.querySelector('button[type=submit]')).toBeNull();
    expect(container.querySelector('input[type="submit"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Pause card animation' })).toHaveAttribute(
      'type',
      'button'
    );
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('phone/telegramHandle/hours render from useSupportContact()', () => {
    mockHook({ data: contact });
    renderPage();

    expect(screen.getByText(contact.phone)).toBeInTheDocument();
    expect(screen.getByText(contact.telegramHandle)).toBeInTheDocument();
    expect(screen.getByText(contact.hours)).toBeInTheDocument();
  });

  it('links the phone and the Telegram handle', () => {
    mockHook({ data: contact });
    renderPage();

    expect(screen.getByRole('link', { name: contact.phone })).toHaveAttribute(
      'href',
      'tel:+251911000000'
    );
    expect(screen.getByRole('link', { name: contact.telegramHandle })).toHaveAttribute(
      'href',
      'https://t.me/akewtutor_support'
    );
  });

  it('supports handles without an @ and keeps external links isolated', () => {
    mockHook({ data: { ...contact, telegramHandle: 'team' } });
    renderPage();
    const telegram = screen.getByRole('link', { name: 'team' });
    expect(telegram).toHaveAttribute('href', 'https://t.me/team');
    expect(telegram).toHaveAttribute('rel', 'noopener noreferrer');
  });
  it('retries a failed lookup without exposing a form', () => {
    const refetch = vi.fn();
    vi.mocked(useSupportContact).mockReturnValue({ error: new Error('offline'), refetch } as never);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refetch).toHaveBeenCalledOnce();
  });
  it('shows a loading state', () => {
    mockHook({ isLoading: true });
    renderPage();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText(contact.phone)).toBeNull();
  });

  it('shows a fallback error when the contact details cannot load', () => {
    mockHook({ error: new Error('boom') });
    renderPage();

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
