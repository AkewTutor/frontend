import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import api from '@/lib/axios';
import type { Badge, Leaderboard, XPProgress } from '@/types';

// `studentId` is only for a Parent viewing a child (FR-SP-014); the server ignores it for a Student.
export function useMyProgress(studentId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.XP_PROGRESS, studentId],
    queryFn: () =>
      api.get<XPProgress>('/gamification/xp/me', { params: { studentId } }).then((r) => r.data),
  });
}

// Live server-computed view: plain non-optimistic read (07-06 §6.8).
export function useLeaderboard(period: 'WEEKLY' | 'MONTHLY', studentId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.LEADERBOARD, period, studentId],
    queryFn: () =>
      api
        .get<Leaderboard>('/gamification/leaderboard', { params: { period, studentId } })
        .then((r) => r.data),
  });
}

type RawBadge = {
  badgeId?: string;
  earnedAt: string;
  name?: string;
  description?: string;
  badge?: { id: string; name: string; description: string };
};
const normalizeBadge = (b: RawBadge): Badge => ({
  badgeId: b.badgeId ?? b.badge?.id ?? '',
  name: b.name ?? b.badge?.name ?? '',
  description: b.description ?? b.badge?.description ?? '',
  earnedAt: b.earnedAt,
});

export function useMyBadges(studentId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.MY_BADGES, studentId],
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    queryFn: () =>
      api
        .get<{ badges: RawBadge[] }>('/gamification/badges/me', { params: { studentId } })
        .then((r) => ({ data: { badges: r.data.badges.map(normalizeBadge) } }))
        .then((r) => r.data),
  });
}

export interface CatalogBadge {
  badgeId: string;
  name: string;
  description: string;
  criteria: string;
  earned: boolean;
  earnedAt: string | null;
}

// GET /gamification/badges/catalog: every active badge with an earned flag (locked/unlocked view).
export function useBadgeCatalog(studentId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.MY_BADGES, 'catalog', studentId],
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    queryFn: () =>
      api
        .get<{ badges: CatalogBadge[] }>('/gamification/badges/catalog', { params: { studentId } })
        .then((r) => r.data),
  });
}
