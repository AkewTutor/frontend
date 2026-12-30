import { ROUTES } from '@/constants';
import { studentPath } from '@/lib/studentPath';
import { useEffect, useRef, useState } from 'react';
import { Search, Moon, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { STUDENT_NAV, PARENT_NAV, TUTOR_NAV } from './navItems';

export default function StudentTools({
  role,
  night,
  toggleTheme,
}: {
  role: 'Parent' | 'Student' | 'Tutor';
  night?: boolean;
  toggleTheme?: () => void;
}) {
  const items = { Parent: PARENT_NAV, Student: STUDENT_NAV, Tutor: TUTOR_NAV }[role];
  const { pathname, search } = useLocation();
  const id = role === 'Parent' ? new URLSearchParams(search).get('studentId') : null;
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const results = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase().trim())
  );
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        dialog.current?.showModal();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <>
      <p className="hidden flex-1 text-sm font-semibold lg:block">
        {role} workspace <span className="mx-1 text-muted-foreground">/</span>{' '}
        {pathname === ROUTES.MESSAGING
          ? 'Messages'
          : toggleTheme
            ? 'Overview'
            : (items.find((item) => item.to === pathname)?.label ?? role)}
      </p>
      <button
        onClick={() => dialog.current?.showModal()}
        type="button"
        aria-label="Search navigation"
        className="ml-auto flex size-10 items-center justify-center gap-2 rounded-xl text-muted-foreground hover:bg-muted sm:w-44 sm:border sm:px-3 sm:text-sm"
      >
        <Search size={18} />
        <span className="hidden sm:inline">Search</span>
        <kbd className="ml-auto hidden rounded bg-muted px-1.5 text-xs sm:inline">Ctrl K</kbd>
      </button>
      <dialog
        aria-label="Search navigation"
        ref={dialog}
        onClose={() => setQuery('')}
        className="m-auto w-[min(92vw,460px)] rounded-2xl border bg-card p-4 text-foreground shadow-xl backdrop:bg-black/40"
      >
        <div className="mb-3 flex items-center gap-2">
          <Search size={18} />
          <input
            autoFocus
            aria-label="Search destinations"
            className="min-w-0 flex-1 rounded-lg p-2"
            placeholder="Search pages"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="p-2"
            aria-label="Close search"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[55vh] overflow-auto">
          {results.map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={studentPath(to, id)}
              onClick={() => dialog.current?.close()}
              className="flex items-center gap-3 rounded-xl p-3 text-sm hover:bg-muted"
            >
              <Icon className={color} size={18} />
              {label}
            </Link>
          ))}
          {!results.length && (
            <p className="p-3 text-sm text-muted-foreground">No matching pages</p>
          )}
        </div>
      </dialog>
      {toggleTheme && (
        <button
          type="button"
          aria-label={
            pathname === ROUTES.MESSAGING
              ? night
                ? 'Use light mode'
                : 'Use dark mode'
              : night
                ? 'Use light overview'
                : 'Use dark overview'
          }
          onClick={toggleTheme}
          className="grid size-10 place-items-center rounded-xl hover:bg-muted sm:border"
        >
          {night ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      )}
    </>
  );
}
