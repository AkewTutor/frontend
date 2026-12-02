import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import api from '@/lib/axios';
import type { ActivePromotion, AdminPromotion, CreatedPromotion } from '@/types';

const adminPromotionsKey = [QUERY_KEYS.PROMOTIONS, 'admin'] as const;

export function useAdminPromotions() {
  return useQuery({
    queryKey: adminPromotionsKey,
    queryFn: () =>
      api.get<{ promotions: AdminPromotion[] }>('/admin/promotions').then((r) => r.data),
  });
}

// The doc shows { promotions: [...] }; the real backend may return a bare array. Normalized to the documented shape.
export function useActivePromotions() {
  return useQuery({
    queryKey: [QUERY_KEYS.PROMOTIONS],
    queryFn: () =>
      api
        .get<ActivePromotion[] | { promotions: ActivePromotion[] }>('/promotions/active')
        .then((r) => ({
          promotions: Array.isArray(r.data) ? r.data : (r.data.promotions ?? []),
        })),
  });
}

export function useCreatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      code: string;
      discountType: 'PERCENT' | 'FIXED_ETB';
      discountValue: string;
      validFrom: string;
      validTo: string;
    }) => api.post<CreatedPromotion>('/admin/promotions', body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROMOTIONS] }),
  });
}

export function useUpdatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; validTo?: string; isActive?: boolean }) =>
      api.patch<AdminPromotion>(`/admin/promotions/${id}`, body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROMOTIONS] }),
  });
}
