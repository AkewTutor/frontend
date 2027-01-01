import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faGraduationCap, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import StudentTools from './StudentTools';
import NotificationBell from '@/components/common/NotificationBell';

interface AppHeaderProps {
  night?: boolean;
  toggleTheme?: () => void;
  menuOpen: boolean;
  onMenuClick: () => void;
}

export default function AppHeader({ menuOpen, onMenuClick, night, toggleTheme }: AppHeaderProps) {
  const { user, logout } = useAuth();

  const parent = user?.role === 'PARENT';
  const tutor = user?.role === 'TUTOR';
  const admin = user?.role === 'ADMIN';
  const workspace = admin || parent || tutor || user?.role === 'STUDENT';
  const role = admin ? 'Admin' : parent ? 'Parent' : tutor ? 'Tutor' : 'Student';
  return (
    <header
      className={
        'fixed inset-x-0 top-0 z-40 h-16 ' +
        (workspace
          ? 'border-b border-border bg-card text-foreground'
          : 'bg-primary text-white shadow-header')
      }
    >
      <div
        className={
          workspace
            ? 'flex h-full items-center px-1 sm:gap-2 sm:px-4 md:pl-0 md:pr-6'
            : 'flex h-full items-center justify-between px-4 md:px-6'
        }
      >
        <div
          className={
            workspace
              ? 'flex items-center gap-1 md:mr-5 md:h-full md:w-56 md:border-r md:pl-7'
              : 'flex items-center gap-3'
          }
        >
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={onMenuClick}
            className="grid size-10 place-items-center md:hidden"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>
          <Link to={admin ? ROUTES.ADMIN_HOME : ROUTES.LANDING} className="flex items-center gap-2">
            {workspace ? (
              <span className="student-logo text-2xl sm:text-3xl font-extrabold tracking-tight text-[#003B46] dark:text-white">
                akew<span className="text-[#ff8875]">.</span>
              </span>
            ) : (
              <>
                <FontAwesomeIcon
                  icon={faGraduationCap}
                  className="text-accent"
                  aria-hidden="true"
                />
                <span className="text-l font-light">AKEWTutor</span>
              </>
            )}
          </Link>
        </div>

        {workspace && <StudentTools role={role} night={night} toggleTheme={toggleTheme} />}
        <div className={workspace ? 'flex items-center sm:gap-3' : 'flex items-center gap-4'}>
          <NotificationBell student={workspace} />
          {workspace && user ? (
            <Link
              to={
                admin
                  ? ROUTES.ADMIN_HOME
                  : parent
                    ? ROUTES.PARENT_GUARDIAN_SETTINGS
                    : tutor
                      ? ROUTES.TUTOR_PROFILE
                      : ROUTES.STUDENT_PROFILE
              }
              className="hidden items-center gap-2 sm:flex"
            >
              <span className="grid size-9 place-items-center rounded-full bg-[#d8eeea] font-bold text-[#065f63]">
                {user.email?.[0]?.toUpperCase() || role[0]}
              </span>
              <span className="hidden max-w-40 truncate text-xs font-semibold md:block">
                {user.email}
                <span className="block text-xs font-normal text-muted-foreground">{role}</span>
              </span>
            </Link>
          ) : (
            user && (
              <span className="hidden max-w-[35vw] truncate text-sm opacity-85 sm:inline">
                {user.email}
              </span>
            )
          )}{' '}
          <button
            type="button"
            aria-label="Log out"
            onClick={logout}
            className={
              'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-pill px-3 py-2 text-s font-semibold whitespace-nowrap transition-colors sm:px-4 ' +
              (workspace
                ? 'border border-border hover:bg-muted'
                : 'bg-dark text-white hover:bg-black')
            }
          >
            <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
            <span className={workspace ? 'sr-only' : 'max-[360px]:sr-only'}>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
