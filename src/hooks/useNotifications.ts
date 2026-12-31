import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { toast } from 'sonner';
import api from '@/lib/axios';
import type { AppNotification } from '@/types';

export interface NotificationsResponse {
  notifications: AppNotification[];
  page: number;
  limit: number;
  total: number;
}

export function useMyNotifications(
  unreadOnly = false,
  page = 1,
  options?: { refetchInterval?: number }
) {
  return useQuery({
    queryKey: [QUERY_KEYS.NOTIFICATIONS, unreadOnly, page],
    queryFn: () =>
      api
        .get<NotificationsResponse>('/notifications', {
          params: { unreadOnly, page, limit: 20 },
        })
        .then((r) => r.data),
    // The bell already polls the first unread page. Keep other visible pages in sync.
    refetchInterval: options?.refetchInterval ?? (unreadOnly && page === 1 ? false : 30_000),
    staleTime: 30_000,
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onError: () => toast.error('Could not mark the notification as read. Please try again.'),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.NOTIFICATIONS] }),
  });
}
