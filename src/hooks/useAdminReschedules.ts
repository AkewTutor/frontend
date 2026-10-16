import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import api from '@/lib/axios';
import { QUERY_KEYS } from '@/constants';
import type { CohortFormat } from '@/types';

export interface PendingRescheduleRow {
  id: string;
  createdAt: string;
  requestedBy: { id: string; name: string | null; email: string | null; role: string };
  requestedNewStart: string;
  sessionId: string;
  currentStart: string;
  currentEnd: string;
  cohortId: string;
  format: CohortFormat | null;
  subjectName: string | null;
}

export function usePendingReschedules() {
  return useQuery<{ requests: PendingRescheduleRow[] }, AxiosError>({
    queryKey: [QUERY_KEYS.ADMIN_RESCHEDULES],
    queryFn: () => api.get('/admin/reschedule').then((r) => r.data),
  });
}

export function useReviewReschedule() {
  const queryClient = useQueryClient();
  return useMutation<unknown, AxiosError, { requestId: string; decision: 'APPROVE' | 'REJECT' }>({
    mutationFn: ({ requestId, decision }) =>
      api.patch(`/admin/reschedule/${requestId}`, { decision }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_RESCHEDULES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SESSIONS] });
    },
  });
}
