import { useEffect, useState, type ComponentType } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

import { ROUTES } from '@/constants';
import './studentWorkspace.css';
import AdminSidebar from '@/components/admin-support/AdminSidebar';
import AppHeader from '@/components/common/AppHeader';
import ParentSidebar from '@/components/common/ParentSidebar';
import type { SidebarProps } from '@/components/common/SidebarNav';
import StudentSidebar from '@/components/common/StudentSidebar';
import TutorSidebar from '@/components/common/TutorSidebar';
import { useAuth } from '@/hooks/useAuth';

const SIDEBARS: Record<string, ComponentType<SidebarProps>> = {
  STUDENT: StudentSidebar,
  PARENT: ParentSidebar,
  TUTOR: TutorSidebar,
  ADMIN: AdminSidebar,
};

export default function DashboardLayout() {
  const { user } = useAuth();
  const parent = user?.role === 'PARENT';
  const tutor = user?.role === 'TUTOR';
  const admin = user?.role === 'ADMIN';
  const workspace = admin || parent || tutor || user?.role === 'STUDENT';
  const { pathname } = useLocation();
  const themedPage = admin
    ? pathname === ROUTES.ADMIN_HOME ||
      pathname === ROUTES.ADMIN_REPORTS ||
      pathname === ROUTES.ADMIN_DISPUTES
    : workspace &&
      (pathname === ROUTES.NOTIFICATIONS ||
        pathname === ROUTES.SUPPORT ||
        pathname === ROUTES.COMPLAINTS ||
        pathname === ROUTES.STUDENT_ACHIEVEMENTS ||
        pathname === ROUTES.STUDENT_GUARDIAN_INVITE ||
        pathname === ROUTES.PARENT_GUARDIAN_SETTINGS ||
        pathname === ROUTES.STUDENT_LEADERBOARD ||
        pathname === ROUTES.STUDENT_CHALLENGES ||
        pathname === ROUTES.TUTOR_ACHIEVEMENTS ||
        pathname === ROUTES.MESSAGING ||
        pathname ===
          (parent ? ROUTES.PARENT_HOME : tutor ? ROUTES.TUTOR_HOME : ROUTES.STUDENT_HOME));
  const [night, setNight] = useState(() => localStorage.getItem('akew-overview-theme') === 'dark');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const Sidebar = user ? SIDEBARS[user.role] : undefined;
  if (user && !Sidebar && import.meta.env.DEV) {
    throw new Error(`DashboardLayout: no sidebar for role "${user.role}"`);
  }

  return (
    <div
      className={
        'min-h-screen bg-background ' +
        (admin ? 'admin-workspace ' : '') +
        (workspace ? 'student-workspace ' : '') +
        (themedPage ? (night ? 'overview dark' : 'overview') : '')
      }
    >
      {workspace && (
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />
      )}
      <AppHeader
        night={night}
        toggleTheme={
          themedPage
            ? () => {
                localStorage.setItem('akew-overview-theme', night ? 'light' : 'dark');
                setNight(!night);
              }
            : undefined
        }
        menuOpen={drawerOpen}
        onMenuClick={() => setDrawerOpen(true)}
      />

      {Sidebar && (
        <aside className="fixed top-16 bottom-0 left-0 z-30 hidden md:block">
          <Sidebar />
        </aside>
      )}

      {Sidebar && drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            className={
              'absolute top-0 left-0 h-full pt-12 ' +
              (workspace ? 'bg-card text-foreground' : 'bg-sidebar text-white')
            }
          >
            <div className="h-full bg-sidebar">
              <Sidebar onNavigate={() => setDrawerOpen(false)} />
            </div>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-1 right-2 grid size-10 place-items-center"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        </div>
      )}

      <main className={workspace ? 'pt-16 md:pl-56' : 'pt-16 md:pl-64'}>
        <div className={themedPage ? 'mx-auto max-w-[1450px] p-4 sm:p-6 lg:p-7' : 'p-6'}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
