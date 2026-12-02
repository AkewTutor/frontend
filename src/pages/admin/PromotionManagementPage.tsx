import { useState } from 'react';
import { toast } from 'sonner';

import PromotionForm from '@/components/admin-payments/PromotionForm';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminPromotions, useCreatePromotion, useUpdatePromotion } from '@/hooks/usePromotions';
import { formatMoney } from '@/lib/money';
import type { AdminPromotion } from '@/types';

function apiMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string } } };
  return e.response?.data?.message ?? fallback;
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function promotionStatus(promo: AdminPromotion): string {
  if (!promo.isActive) return 'Inactive';
  const now = Date.now();
  if (new Date(promo.validFrom).getTime() > now) return 'Scheduled';
  if (new Date(promo.validTo).getTime() < now) return 'Expired';
  return 'Active';
}

export default function PromotionManagementPage() {
  const [showForm, setShowForm] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [edit, setEdit] = useState<{ id: string; validTo: string; error?: string } | null>(null);
  const { data, isLoading, isError } = useAdminPromotions();
  const create = useCreatePromotion();
  const update = useUpdatePromotion();

  const toggleActive = (promo: AdminPromotion) => {
    const isActive = !promo.isActive;
    update.mutate(
      { id: promo.id, isActive },
      {
        onSuccess: () =>
          toast.success(isActive ? 'Promotion reactivated.' : 'Promotion deactivated.'),
        onError: (error) =>
          toast.error(apiMessage(error, 'Could not change the promotion status.')),
      }
    );
  };

  const saveEndDate = (promo: AdminPromotion) => {
    if (edit?.id !== promo.id) return;
    const end = new Date(edit.validTo);
    if (!Number.isFinite(end.getTime()) || end <= new Date(promo.validFrom)) {
      setEdit({ ...edit, error: 'End date must be after start date.' });
      return;
    }
    setEdit({ ...edit, error: undefined });
    update.mutate(
      { id: promo.id, validTo: end.toISOString() },
      {
        onSuccess: () => {
          setEdit(null);
          toast.success('Promotion updated.');
        },
        onError: (error) =>
          setEdit({ ...edit, error: apiMessage(error, 'Could not update the promotion.') }),
      }
    );
  };

  const renderList = () => {
    if (isLoading) return <p role="status">Loading promotions…</p>;
    if (isError || !data || !Array.isArray(data.promotions)) {
      return <p role="alert">Could not load promotions.</p>;
    }
    if (data.promotions.length === 0) return <EmptyState message="No promotions yet." />;
    return (
      <ul className="flex flex-col gap-2">
        {data.promotions.map((promo) => {
          const action = promo.isActive ? 'Deactivate' : 'Reactivate';
          const extendBeforeReactivating =
            !promo.isActive && new Date(promo.validTo).getTime() < Date.now();
          return (
            <li key={promo.id} className="flex flex-col gap-3 rounded-m border border-border p-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-m font-semibold">{promo.code}</p>
                  <p className="text-s text-muted-foreground">
                    {promo.discountType === 'PERCENT'
                      ? `${promo.discountValue}% off`
                      : `${formatMoney(promo.discountValue)} off`}{' '}
                    · {promotionStatus(promo)} · until{' '}
                    {new Date(promo.validTo).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={`Edit end date for ${promo.code}`}
                    disabled={update.isPending}
                    onClick={() =>
                      setEdit({ id: promo.id, validTo: toLocalDateTime(promo.validTo) })
                    }
                  >
                    Edit end date
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={`${action} ${promo.code}`}
                    aria-describedby={
                      extendBeforeReactivating ? `promotion-expired-${promo.id}` : undefined
                    }
                    disabled={update.isPending || extendBeforeReactivating}
                    onClick={() => toggleActive(promo)}
                  >
                    {action}
                  </Button>
                </div>
              </div>
              {extendBeforeReactivating && (
                <p id={`promotion-expired-${promo.id}`} className="text-s text-muted-foreground">
                  Extend the end date to reactivate this code.
                </p>
              )}
              {edit?.id === promo.id && (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    saveEndDate(promo);
                  }}
                >
                  <Label htmlFor={`promotion-end-${promo.id}`}>Valid to</Label>
                  <Input
                    id={`promotion-end-${promo.id}`}
                    type="datetime-local"
                    value={edit.validTo}
                    disabled={update.isPending}
                    onChange={(event) => setEdit({ id: promo.id, validTo: event.target.value })}
                  />
                  {edit.error && <p role="alert">{edit.error}</p>}
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={update.isPending}>
                      Save end date
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={update.isPending}
                      onClick={() => setEdit(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-space-md p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-l font-bold">Promotions</h1>
        <Button type="button" onClick={() => setShowForm((v) => !v)}>
          New promotion
        </Button>
      </div>

      {showForm && (
        <PromotionForm
          key={formKey}
          isSubmitting={create.isPending}
          onSubmit={(values) =>
            create.mutate(values, {
              onSuccess: () => {
                toast.success('Promotion created.');
                setFormKey((k) => k + 1);
                setShowForm(false);
              },
              onError: (error) => toast.error(apiMessage(error, 'Could not create the promotion.')),
            })
          }
        />
      )}

      {renderList()}
    </div>
  );
}
