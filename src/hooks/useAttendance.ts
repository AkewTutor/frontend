import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import api from '@/lib/axios';
import { QUERY_KEYS } from '@/constants';

export type TutorAnswer = 'HELD' | 'NOT_HELD' | 'TECHNICAL';
export type StudentAnswer = 'ATTENDED' | 'TUTOR_NO_SHOW' | 'MISSED';
export type AttendanceState = 'OPEN' | 'RESOLVED' | 'NEEDS_REVIEW' | 'UNRESOLVED';

export interface PendingAttendanceItem {
  id: string;
  scheduledStart: string;
  scheduledEnd: string;
  subjectName: string | null;
  studentId: string | null;
}

export interface MyAttendance {
  sessionId: string;
  state: AttendanceState;
  resolution: string | null;
  ended: boolean;
  answerDeadline: string;
  canAnswer: boolean;
  canDispute: boolean;
  myAnswer: string | null;
  studentId?: string;
  originalClass?: {
    subjectName: string;
    tutorName: string | null;
    scheduledStart: string;
    scheduledEnd: string;
  };
  makeup?: { id: string; scheduledStart: string; scheduledEnd: string } | null;
  roster?: Array<{ studentId: string; name: string; roll: 'PRESENT' | 'ABSENT' | null }>;
}

export interface QueueItem {
  sessionId: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: string;
  subjectName: string | null;
  format: string | null;
  tutorName: string | null;
  hasLink: boolean;
  hasRecording: boolean;
  state: AttendanceState;
  reviewReason: string | null;
  resolution: string | null;
  disputeReason: string | null;
  actualDurationMinutes: number | null;
  joins: Array<{ name?: string; role?: string; joinedAt: string }>;
  answers: Array<{
    name?: string;
    role?: string;
    studentId: string | null;
    answer: string;
    durationMinutes: number | null;
    reason: string | null;
  }>;
}

export function usePendingAttendance(enabled = true) {
  return useQuery<{ sessions: PendingAttendanceItem[] }, AxiosError>({
    queryKey: [QUERY_KEYS.ATTENDANCE_PENDING],
    queryFn: () => api.get('/sessions/attendance/pending').then((r) => r.data),
    enabled,
  });
}

export function useMyAttendance(sessionId?: string) {
  return useQuery<MyAttendance, AxiosError>({
    queryKey: [QUERY_KEYS.ATTENDANCE_MINE, sessionId],
    queryFn: () => api.get(`/sessions/${sessionId}/attendance`).then((r) => r.data),
    enabled: Boolean(sessionId),
  });
}

function useRefresh() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.ATTENDANCE_PENDING] });
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.ATTENDANCE_MINE] });
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.ATTENDANCE_QUEUE] });
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.SESSIONS] });
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.SESSION_DETAIL] });
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.SESSION_MISSES] });
  };
}

export function useSubmitTutorReport(sessionId: string) {
  const refresh = useRefresh();
  return useMutation<
    unknown,
    AxiosError,
    {
      answer: TutorAnswer;
      durationMinutes?: number;
      reason?: string;
      roll?: Array<{ studentId: string; present: boolean }>;
    }
  >({
    mutationFn: (body) =>
      api.post(`/sessions/${sessionId}/attendance/tutor`, body).then((r) => r.data),
    onSuccess: refresh,
  });
}

export function useSubmitStudentReport() {
  const refresh = useRefresh();
  return useMutation<
    unknown,
    AxiosError,
    { sessionId: string; answer: StudentAnswer; studentId?: string | null }
  >({
    mutationFn: ({ sessionId, answer, studentId }) =>
      api
        .post(`/sessions/${sessionId}/attendance/student`, {
          answer,
          ...(studentId ? { studentId } : {}),
        })
        .then((r) => r.data),
    onSuccess: refresh,
  });
}

export function useDisputeAttendance(sessionId: string) {
  const refresh = useRefresh();
  return useMutation<unknown, AxiosError, { reason: string }>({
    mutationFn: (body) =>
      api.post(`/sessions/${sessionId}/attendance/dispute`, body).then((r) => r.data),
    onSuccess: refresh,
  });
}

export function useAttendanceQueue(params: { page?: number; limit?: number; state?: string }) {
  return useQuery<{ items: QueueItem[]; page: number; limit: number; total: number }, AxiosError>({
    queryKey: [QUERY_KEYS.ATTENDANCE_QUEUE, params],
    queryFn: () => api.get('/session-miss/queue', { params }).then((r) => r.data),
  });
}

export function useAdminResolveAttendance() {
  const refresh = useRefresh();
  return useMutation<
    unknown,
    AxiosError,
    { sessionId: string; outcome: 'HELD' | 'TUTOR_MISS' | 'STUDENT_MISS'; note: string }
  >({
    mutationFn: ({ sessionId, ...body }) =>
      api.post(`/session-miss/queue/${sessionId}/resolve`, body).then((r) => r.data),
    onSuccess: refresh,
  });
}

export function apiMessage(error: unknown, fallback: string) {
  return (error as AxiosError<{ message?: string }> | null)?.response?.data?.message ?? fallback;
}
