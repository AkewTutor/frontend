import {
  type LucideIcon,
  Bell,
  Tag,
  Percent,
  Gavel,
  ChartPie,
  Megaphone,
  FileText,
  Video,
  CalendarDays,
  ClockAlert,
  ClipboardCheck,
  CirclePause,
  ShieldCheck,
  House,
  BookOpen,
  ChartNoAxesCombined,
  Library,
  MessagesSquare,
  Search,
  Sparkles,
  Users,
  Award,
  Zap,
  Trophy,
  UserRound,
  UserRoundPlus,
  Wallet,
  ReceiptText,
  LifeBuoy,
  Flag,
} from 'lucide-react';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { faBell } from '@fortawesome/free-solid-svg-icons';

import { ROUTES } from '@/constants';

export interface NavItem {
  label: string;
  to: string;
  icon: IconDefinition;
  /** Exact match only (role home links). */
  end?: boolean;
}

const notifications = {
  label: 'Notifications',
  to: ROUTES.NOTIFICATIONS,
  icon: Bell,
  color: 'text-orange-600',
};

export const STUDENT_GROUPS: {
  label: string;
  items: (Omit<NavItem, 'icon'> & { icon: LucideIcon; color: string })[];
}[] = [
  {
    label: 'Workspace',
    items: [
      {
        label: 'Home',
        to: ROUTES.STUDENT_HOME,
        icon: House,
        color: 'text-teal-600',
        end: true,
      },
      {
        label: 'My learning',
        to: ROUTES.STUDENT_UPCOMING_CLASSES,
        icon: BookOpen,
        color: 'text-blue-600',
      },
      {
        label: 'Progress',
        to: ROUTES.STUDENT_PROGRESS,
        icon: ChartNoAxesCombined,
        color: 'text-violet-600',
      },
      {
        label: 'Library',
        to: ROUTES.LIBRARY,
        icon: Library,
        color: 'text-amber-600',
      },
      {
        label: 'Messages',
        to: ROUTES.MESSAGING,
        icon: MessagesSquare,
        color: 'text-pink-600',
      },
    ],
  },
  {
    label: 'Tutoring',
    items: [
      {
        label: 'Find a tutor',
        to: ROUTES.STUDENT_FIND_TUTOR,
        icon: Search,
        color: 'text-sky-600',
      },
      {
        label: 'Recommendations',
        to: ROUTES.STUDENT_RECOMMENDATIONS,
        icon: Sparkles,
        color: 'text-amber-600',
      },
      {
        label: 'Group status',
        to: ROUTES.STUDENT_GROUP_STATUS,
        icon: Users,
        color: 'text-indigo-600',
      },
    ],
  },
  {
    label: 'Milestones',
    items: [
      {
        label: 'Achievements',
        to: ROUTES.STUDENT_ACHIEVEMENTS,
        icon: Award,
        color: 'text-orange-600',
      },
      {
        label: 'Challenges',
        to: ROUTES.STUDENT_CHALLENGES,
        icon: Zap,
        color: 'text-violet-600',
      },
      {
        label: 'Leaderboard',
        to: ROUTES.STUDENT_LEADERBOARD,
        icon: Trophy,
        color: 'text-amber-600',
      },
    ],
  },
  {
    label: 'Account',
    items: [
      notifications,
      {
        label: 'Profile',
        to: ROUTES.STUDENT_PROFILE,
        icon: UserRound,
        color: 'text-blue-600',
      },
      {
        label: 'Guardian invite',
        to: ROUTES.STUDENT_GUARDIAN_INVITE,
        icon: UserRoundPlus,
        color: 'text-teal-600',
      },
      {
        label: 'Payments',
        to: ROUTES.PAYMENTS,
        icon: Wallet,
        color: 'text-emerald-600',
        end: true,
      },
      {
        label: 'Payment history',
        to: ROUTES.PAYMENT_HISTORY,
        icon: ReceiptText,
        color: 'text-indigo-600',
      },
      {
        label: 'Support',
        to: ROUTES.SUPPORT,
        icon: LifeBuoy,
        color: 'text-teal-600',
      },
      {
        label: 'Complaints',
        to: ROUTES.COMPLAINTS,
        icon: Flag,
        color: 'text-rose-600',
      },
    ],
  },
];
export const STUDENT_NAV = STUDENT_GROUPS.flatMap((group) => group.items);

export const PARENT_GROUPS: typeof STUDENT_GROUPS = [
  {
    label: 'Family',
    items: [
      { label: 'Home', to: ROUTES.PARENT_HOME, icon: House, color: 'text-teal-600', end: true },
      {
        label: 'My learning',
        to: ROUTES.STUDENT_UPCOMING_CLASSES,
        icon: BookOpen,
        color: 'text-blue-600',
      },
      {
        label: 'Assessments',
        to: ROUTES.PARENT_ASSESSMENT_HISTORY,
        icon: ClipboardCheck,
        color: 'text-violet-600',
      },
      { label: 'Messages', to: ROUTES.MESSAGING, icon: MessagesSquare, color: 'text-pink-600' },
      { label: 'Find a tutor', to: ROUTES.STUDENT_FIND_TUTOR, icon: Search, color: 'text-sky-600' },
      { label: 'Library', to: ROUTES.LIBRARY, icon: Library, color: 'text-amber-600' },
      {
        label: 'Leaderboard',
        to: ROUTES.STUDENT_LEADERBOARD,
        icon: Trophy,
        color: 'text-amber-600',
      },
      { label: 'Challenges', to: ROUTES.STUDENT_CHALLENGES, icon: Zap, color: 'text-violet-600' },
      {
        label: 'Achievements',
        to: ROUTES.STUDENT_ACHIEVEMENTS,
        icon: Award,
        color: 'text-orange-600',
      },
    ],
  },
  {
    label: 'Billing',
    items: [
      {
        label: 'Payments',
        to: ROUTES.PAYMENTS,
        icon: Wallet,
        color: 'text-emerald-600',
        end: true,
      },
      {
        label: 'Payment history',
        to: ROUTES.PAYMENT_HISTORY,
        icon: ReceiptText,
        color: 'text-indigo-600',
      },
      {
        label: 'Paused payments',
        to: ROUTES.PAYMENT_PAUSED,
        icon: CirclePause,
        color: 'text-amber-600',
      },
    ],
  },
  {
    label: 'Account',
    items: [
      notifications,
      {
        label: 'Add student',
        to: ROUTES.PARENT_ADD_STUDENT,
        icon: UserRoundPlus,
        color: 'text-teal-600',
      },
      {
        label: 'Guardian settings',
        to: ROUTES.PARENT_GUARDIAN_SETTINGS,
        icon: ShieldCheck,
        color: 'text-blue-600',
      },
      { label: 'Support', to: ROUTES.SUPPORT, icon: LifeBuoy, color: 'text-teal-600' },
      { label: 'Complaints', to: ROUTES.COMPLAINTS, icon: Flag, color: 'text-rose-600' },
    ],
  },
];
export const PARENT_NAV = PARENT_GROUPS.flatMap((group) => group.items);

export const TUTOR_GROUPS: typeof STUDENT_GROUPS = [
  {
    label: 'Teaching',
    items: [
      { label: 'Home', to: ROUTES.TUTOR_HOME, icon: House, color: 'text-teal-600', end: true },
      { label: 'Classes', to: ROUTES.TUTOR_CLASSES, icon: Video, color: 'text-blue-600' },
      {
        label: 'Availability',
        to: ROUTES.TUTOR_AVAILABILITY,
        icon: CalendarDays,
        color: 'text-violet-600',
      },
      {
        label: 'Session misses',
        to: ROUTES.TUTOR_SESSION_MISSES,
        icon: ClockAlert,
        color: 'text-orange-600',
      },
      { label: 'Messages', to: ROUTES.MESSAGING, icon: MessagesSquare, color: 'text-pink-600' },
      { label: 'Library', to: ROUTES.LIBRARY, icon: Library, color: 'text-amber-600' },
    ],
  },
  {
    label: 'Account',
    items: [
      notifications,
      { label: 'Profile', to: ROUTES.TUTOR_PROFILE, icon: UserRound, color: 'text-blue-600' },
      { label: 'Subjects', to: ROUTES.TUTOR_SUBJECTS, icon: BookOpen, color: 'text-violet-600' },
      { label: 'Earnings', to: ROUTES.TUTOR_EARNINGS, icon: Wallet, color: 'text-emerald-600' },
      {
        label: 'Achievements',
        to: ROUTES.TUTOR_ACHIEVEMENTS,
        icon: Award,
        color: 'text-orange-600',
      },
      { label: 'Support', to: ROUTES.SUPPORT, icon: LifeBuoy, color: 'text-teal-600' },
      { label: 'Complaints', to: ROUTES.COMPLAINTS, icon: Flag, color: 'text-rose-600' },
    ],
  },
];
export const TUTOR_NAV = TUTOR_GROUPS.flatMap((group) => group.items);

export const ADMIN_GROUPS: typeof STUDENT_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { label: 'Home', to: ROUTES.ADMIN_HOME, icon: House, color: 'text-teal-600', end: true },
      { label: 'Reports', to: ROUTES.ADMIN_REPORTS, icon: ChartPie, color: 'text-rose-600' },
      {
        label: 'Tutor verification',
        to: ROUTES.ADMIN_TUTOR_VERIFICATION,
        icon: ShieldCheck,
        color: 'text-blue-600',
      },
      { label: 'People', to: ROUTES.ADMIN_PEOPLE, icon: Users, color: 'text-violet-600' },
      { label: 'Subjects', to: ROUTES.ADMIN_SUBJECTS, icon: BookOpen, color: 'text-orange-600' },
    ],
  },
  {
    label: 'Learning',
    items: [
      {
        label: 'Matching queue',
        to: ROUTES.ADMIN_MATCHING_QUEUE,
        icon: ClipboardCheck,
        color: 'text-rose-600',
      },
      {
        label: 'Manual assignment',
        to: ROUTES.ADMIN_MANUAL_ASSIGNMENT,
        icon: UserRoundPlus,
        color: 'text-teal-600',
      },
      {
        label: 'Recording compliance',
        to: ROUTES.ADMIN_RECORDING_COMPLIANCE,
        icon: Video,
        color: 'text-blue-600',
      },
      { label: 'Library', to: ROUTES.ADMIN_LIBRARY, icon: Library, color: 'text-violet-600' },
      {
        label: 'Session misses',
        to: ROUTES.ADMIN_SESSION_MISSES,
        icon: ClockAlert,
        color: 'text-orange-600',
      },
      {
        label: 'Reschedules',
        to: ROUTES.ADMIN_RESCHEDULES,
        icon: CalendarDays,
        color: 'text-rose-600',
      },
      {
        label: 'Assessments',
        to: ROUTES.ADMIN_ASSESSMENT_HISTORY,
        icon: ChartNoAxesCombined,
        color: 'text-teal-600',
      },
      { label: 'Badges', to: ROUTES.ADMIN_BADGES, icon: Award, color: 'text-blue-600' },
      { label: 'Challenges', to: ROUTES.ADMIN_CHALLENGES, icon: Zap, color: 'text-violet-600' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Pricing', to: ROUTES.ADMIN_PRICING, icon: Tag, color: 'text-orange-600' },
      { label: 'Promotions', to: ROUTES.ADMIN_PROMOTIONS, icon: Percent, color: 'text-rose-600' },
      { label: 'Refunds', to: ROUTES.ADMIN_REFUNDS, icon: ReceiptText, color: 'text-teal-600' },
      { label: 'Payouts', to: ROUTES.ADMIN_PAYOUTS, icon: Wallet, color: 'text-blue-600' },
    ],
  },
  {
    label: 'Support',
    items: [
      {
        label: 'Conversations',
        to: ROUTES.ADMIN_MESSAGING,
        icon: MessagesSquare,
        color: 'text-violet-600',
      },
      { label: 'Disputes', to: ROUTES.ADMIN_DISPUTES, icon: Gavel, color: 'text-orange-600' },
      {
        label: 'Announcements',
        to: ROUTES.ADMIN_ANNOUNCEMENTS,
        icon: Megaphone,
        color: 'text-teal-600',
      },
      { label: 'Policies', to: ROUTES.ADMIN_POLICIES, icon: FileText, color: 'text-blue-600' },
    ],
  },
];
export const ADMIN_NAV = ADMIN_GROUPS.flatMap((group) => group.items);

// Re-exported so the bell can reuse it later without another import.
export const NOTIFICATION_ICON = faBell;
