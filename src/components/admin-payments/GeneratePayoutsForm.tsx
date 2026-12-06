import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGeneratePayouts } from '@/hooks/useGeneratePayouts';

function apiMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string } } };
  return e.response?.data?.message ?? fallback;
}

export default function GeneratePayoutsForm() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const generate = useGeneratePayouts();
  const valid = Boolean(start && end && end > start);

  const submit = () =>
    generate.mutate(
      { periodStart: start, periodEnd: end },
      {
        onSuccess: ({ created }) =>
          toast.success(
            created > 0 ? `${created} payout(s) created.` : 'No unpaid earnings in that period.'
          ),
        onError: (error) => toast.error(apiMessage(error, 'Could not generate payouts.')),
      }
    );

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-m border border-border p-3">
      <div className="flex flex-col gap-1">
        <Label htmlFor="payout-start">Period start</Label>
        <Input
          id="payout-start"
          type="date"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="payout-end">Period end</Label>
        <Input id="payout-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>
      <Button type="button" disabled={!valid || generate.isPending} onClick={submit}>
        {generate.isPending ? 'Generating…' : 'Generate payouts'}
      </Button>
    </div>
  );
}
