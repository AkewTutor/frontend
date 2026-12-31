import { studentPath } from '@/lib/studentPath';
import { NavLink, useSearchParams } from 'react-router-dom';

import type { SidebarProps } from '@/components/common/SidebarNav';
import { STUDENT_GROUPS } from '@/components/common/navItems';

export default function StudentSidebar(props: SidebarProps) {
  return <WorkspaceSidebar groups={STUDENT_GROUPS} label="Student navigation" {...props} />;
}

export function WorkspaceSidebar({
  onNavigate,
  groups,
  label,
  parent,
}: SidebarProps & { parent?: boolean; groups: typeof STUDENT_GROUPS; label: string }) {
  const [params] = useSearchParams();
  return (
    <nav
      aria-label={label}
      className="h-full w-60 max-w-[90vw] space-y-4 md:w-56 overflow-y-auto overscroll-contain border-r border-border bg-card px-3 py-4"
    >
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[.14em] text-muted-foreground">
            {group.label}
          </p>
          {group.items.map((item) => (
            <NavLink
              key={item.to}
              to={studentPath(item.to, parent ? params.get('studentId') : null)}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors motion-reduce:transition-none md:min-h-10 ' +
                (isActive
                  ? 'bg-[#e5f4f3] font-bold text-[#00676b] dark:bg-teal-900 dark:text-teal-100'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground')
              }
            >
              <item.icon
                size={19}
                strokeWidth={2.1}
                className={item.color + ' dark:brightness-150'}
                aria-hidden="true"
              />
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}
