import type { SidebarProps } from './SidebarNav';
import { WorkspaceSidebar } from './StudentSidebar';
import { PARENT_GROUPS } from './navItems';

export default function ParentSidebar(props: SidebarProps) {
  return <WorkspaceSidebar parent groups={PARENT_GROUPS} label="Parent navigation" {...props} />;
}
