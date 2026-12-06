import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';
import type { NextPaymentDueItem } from '@/types';

// Parents must pass the child's studentId; the query waits until it is known.
export function useNextPaymentDue(studentId?: string) {
  const role = useAuthStore((s) => s.user?.role);
  return useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_HISTORY, 'next-due', studentId],
    enabled: role !== 'PARENT' || Boolean(studentId),
    queryFn: () =>
      api
        .get<{ items: NextPaymentDueItem[] }>('/payments/next-due', {
          params: studentId ? { studentId } : {},
        })
        .then((r) => r.data),
  });
}
