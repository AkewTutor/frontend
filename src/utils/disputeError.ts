import type { AxiosError } from 'axios';

// Server messages for dispute updates ("A resolution action is required", 409 closed) are admin-safe.
export function disputeErrorMessage(error: AxiosError): string {
  const message = (error.response?.data as { message?: unknown } | undefined)?.message;
  if (typeof message === 'string' && message) return message;
  return 'Could not save this change. Please try again.';
}
