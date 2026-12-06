import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import api from '@/lib/axios';
import type { DuePayout } from '@/types';

export function useDuePayouts(filter: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.PAYOUTS, 'due', filter],
    queryFn: () =>
      api
        .get<{ due: DuePayout[] }>('/admin/payouts/due', { params: filter ? { filter } : {} })
        .then((r) => r.data),
  });
}

export function useGenerateForTutor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { tutorId: string; periodStart: string; periodEnd: string }) =>
      api.post<{ created: number }>('/admin/payouts/generate', body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.PAYOUTS] }),
  });
}
