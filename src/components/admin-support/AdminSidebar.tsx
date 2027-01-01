import { WorkspaceSidebar } from '@/components/common/StudentSidebar';
import { type SidebarProps } from '@/components/common/SidebarNav';
import { ADMIN_GROUPS } from '@/components/common/navItems';

export default function AdminSidebar(props: SidebarProps) {
  return <WorkspaceSidebar groups={ADMIN_GROUPS} label="Admin navigation" {...props} />;
}
