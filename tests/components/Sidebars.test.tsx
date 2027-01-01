import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { matchRoutes, MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';

import StudentSidebar from '@/components/common/StudentSidebar';
import ParentSidebar from '@/components/common/ParentSidebar';
import TutorSidebar from '@/components/common/TutorSidebar';
import AdminSidebar from '@/components/admin-support/AdminSidebar';
import { ADMIN_NAV, PARENT_NAV, STUDENT_NAV, TUTOR_NAV } from '@/components/common/navItems';
import { ROUTES } from '@/constants';
import AdminHomePage from '@/pages/admin/AdminHomePage';
import router from '@/routes';

const cases = [
  ['Student', StudentSidebar, STUDENT_NAV, ROUTES.STUDENT_HOME],
  ['Parent', ParentSidebar, PARENT_NAV, ROUTES.PARENT_HOME],
  ['Tutor', TutorSidebar, TUTOR_NAV, ROUTES.TUTOR_HOME],
  ['Admin', AdminSidebar, ADMIN_NAV, ROUTES.ADMIN_HOME],
] as const;

describe('role sidebars', () => {
  it.each(cases)('%s sidebar renders every nav item', (_n, Sidebar, items, home) => {
    render(
      <MemoryRouter initialEntries={[home]}>
        <Sidebar />
      </MemoryRouter>
    );
    expect(screen.getAllByRole('link')).toHaveLength(items.length);
  });

  it.each(cases)('%s sidebar marks only the current link active', (_n, Sidebar, _i, home) => {
    render(
      <MemoryRouter initialEntries={[home]}>
        <Sidebar />
      </MemoryRouter>
    );
    const active = screen
      .getAllByRole('link')
      .filter((l) => l.getAttribute('aria-current') === 'page');
    expect(active).toHaveLength(1);
    expect(active[0]).toHaveTextContent('Home');
  });

  it('nav links are unique per sidebar', () => {
    for (const items of [STUDENT_NAV, PARENT_NAV, TUTOR_NAV, ADMIN_NAV]) {
      const tos = items.map((i) => i.to);
      expect(new Set(tos).size).toBe(tos.length);
    }
  });

  it('lists each admin destination on Admin Home and keeps it behind the admin guard', () => {
    render(
      <MemoryRouter initialEntries={[ROUTES.ADMIN_HOME]}>
        <QueryClientProvider
          client={new QueryClient({ defaultOptions: { queries: { enabled: false } } })}
        >
          <AdminHomePage />
        </QueryClientProvider>
      </MemoryRouter>
    );
    const nav = within(screen.getByRole('navigation', { name: 'Admin quick links' }));
    const destinations = ADMIN_NAV.filter(({ to }) => to !== ROUTES.ADMIN_HOME);
    expect(nav.getAllByRole('link')).toHaveLength(destinations.length);
    for (const { label, to } of destinations) {
      expect(nav.getByRole('link', { name: label })).toHaveAttribute('href', to);
      const matches = matchRoutes(router.routes, to);
      expect(matches?.at(-1)?.route.path).toBe(to);
      expect(matches?.[0]?.route.handle).toEqual({ roles: ['ADMIN'] });
    }
  });
});
