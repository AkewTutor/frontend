import { ROUTES } from '@/constants';

const scopedRoutes = new Set<string>([
  ROUTES.PARENT_HOME,
  ROUTES.STUDENT_ACHIEVEMENTS,
  ROUTES.STUDENT_LEADERBOARD,
  ROUTES.STUDENT_CHALLENGES,
  ROUTES.PARENT_ASSESSMENT_HISTORY,
  ROUTES.STUDENT_UPCOMING_CLASSES,
  ROUTES.PAYMENTS,
  ROUTES.PAYMENT_HISTORY,
]);

// A URL selects a student. The destination must still resolve the active relationship.
export function studentPath(path: string, studentId?: string | null) {
  return studentId && scopedRoutes.has(path)
    ? path + '?' + new URLSearchParams({ studentId })
    : path;
}
