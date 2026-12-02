import { ROUTES } from '@/constants';
import { safeReturnTo } from '@/lib/safeReturnTo';

const TYPE_ROUTES: Record<string, string> = {
  NEW_MESSAGE: ROUTES.MESSAGING,
  COMPLAINT_RESOLVED: ROUTES.COMPLAINTS,
};

export function notificationTypeToRoute(type: string): string {
  return TYPE_ROUTES[type] ?? ROUTES.NOTIFICATIONS;
}

export function notificationPayloadLink(payload: Record<string, unknown>): string | null {
  const link = payload.link;
  return typeof link === 'string' && !/\s/.test(link) ? safeReturnTo(link) : null;
}
