import type { ActivityEventType } from '@/types';
export const types = {
  BOOKING: { label: 'New learning groups', color: '#109892' },
  PAYMENT: { label: 'Payments', color: '#5486EB' },
  DISPUTE: { label: 'Complaints', color: '#F8816B' },
  TUTOR_VERIFICATION: { label: 'Tutor verifications', color: '#9775DB' },
  REFUND: { label: 'Refunds', color: '#E9A839' },
  PAYOUT: { label: 'Payouts', color: '#599C59' },
} satisfies Record<ActivityEventType, { label: string; color: string }>;

export const categories = Object.keys(types) as ActivityEventType[];
export const category = (type: ActivityEventType) => types[type];
