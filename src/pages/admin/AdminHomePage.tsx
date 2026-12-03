import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from 'react-router-dom';

import { ADMIN_NAV } from '@/components/common/navItems';
import { ROUTES } from '@/constants';

const quickLinks = ADMIN_NAV.filter(({ to }) => to !== ROUTES.ADMIN_HOME);

export default function AdminHomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-space-md p-6">
      <h1 className="text-l font-bold">Admin home</h1>
      <nav aria-label="Admin quick links">
        <ul className="grid gap-space-sm sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map(({ to, label, icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex h-full items-center gap-3 rounded-md border border-border bg-white px-4 py-3 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <FontAwesomeIcon icon={icon} className="w-4 shrink-0" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
