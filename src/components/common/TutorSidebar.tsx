import type { SidebarProps } from './SidebarNav';
import { WorkspaceSidebar } from './StudentSidebar';
import { TUTOR_GROUPS } from './navItems';
export default function TutorSidebar(props: SidebarProps) {
  return <WorkspaceSidebar groups={TUTOR_GROUPS} label="Tutor navigation" {...props} />;
}
