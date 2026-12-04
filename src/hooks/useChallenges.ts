import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import api from '@/lib/axios';
import type { Challenge, ChallengeProgress } from '@/types';

// The real backend returns a bare array here; doc 06 shows { challenges: [...] }. Normalized to the documented shape.
export function useActiveChallenges() {
  return useQuery({
    queryKey: [QUERY_KEYS.CHALLENGES],
    queryFn: () =>
      api.get<Challenge[] | { challenges: Challenge[] }>('/gamification/challenges').then((r) => ({
        challenges: Array.isArray(r.data) ? r.data : (r.data.challenges ?? []),
      })),
  });
}

export function useMyChallengeProgress(studentId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.CHALLENGE_PROGRESS, studentId],
    queryFn: () =>
      api
        .get<{ progress: ChallengeProgress[] }>('/gamification/challenges/me', {
          params: { studentId },
        })
        .then((r) => r.data),
  });
}

// POST /admin/challenges. 400 "End time must be after start time" is shown by the page.
export function useCreateChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      title: string;
      description: string;
      period: 'WEEKLY' | 'MONTHLY';
      startsAt: string;
      endsAt: string;
      targetValue: number;
    }) => api.post<Challenge>('/admin/challenges', body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.CHALLENGES] }),
  });
}

export interface AdminChallenge {
  id: string;
  title: string;
  description: string;
  period: 'WEEKLY' | 'MONTHLY';
  startsAt: string;
  endsAt: string;
  targetValue: number;
  isActive: boolean;
}

// GET /admin/challenges: the built-in challenges for the current week and month.
export function useAdminChallenges() {
  return useQuery({
    queryKey: [QUERY_KEYS.CHALLENGES, 'admin'],
    queryFn: () =>
      api.get<{ challenges: AdminChallenge[] }>('/admin/challenges').then((r) => r.data),
  });
}

// PATCH /admin/challenges/:id. Built-in challenges can only be activated or deactivated.
export function useToggleChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { challengeId: string; isActive: boolean }) =>
      api.patch(`/admin/challenges/${v.challengeId}`, { isActive: v.isActive }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.CHALLENGES] }),
  });
}
