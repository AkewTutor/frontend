import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faGraduationCap, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import NotificationBell from '@/components/common/NotificationBell';

interface AppHeaderProps {
  menuOpen: boolean;
  onMenuClick: () => void;
}

export default function AppHeader({ menuOpen, onMenuClick }: AppHeaderProps) {
  const { user, logout } = useAuth();

  const student = user?.role === 'STUDENT';
  return (
    <header
      className={
        'fixed inset-x-0 top-0 z-40 h-16 ' +
        (student
          ? 'border-b border-border bg-card text-foreground'
          : 'bg-primary text-white shadow-header')
      }
    >
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={onMenuClick}
            className="grid size-10 place-items-center md:hidden"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>
          <Link to={ROUTES.LANDING} className="flex items-center gap-2">
            {student ? (
              <span className="text-3xl font-extrabold tracking-tight text-[#003B46] dark:text-white">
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

        <div className="flex items-center gap-4">
          <NotificationBell student={student} />
          {user && (
            <span className="hidden max-w-[35vw] truncate text-sm opacity-85 sm:inline">
              {user.email}
            </span>
          )}{' '}
          <button
            type="button"
            aria-label="Log out"
            onClick={logout}
            className={
              'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-pill px-3 py-2 text-s font-semibold whitespace-nowrap transition-colors sm:px-4 ' +
              (student
                ? 'border border-border hover:bg-muted'
                : 'bg-dark text-white hover:bg-black')
            }
          >
            <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
            <span className="max-[360px]:sr-only">Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
