import { toast } from 'sonner';

import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { useAdminChallenges, useToggleChallenge } from '@/hooks/useChallenges';

function apiMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string } } };
  return e.response?.data?.message ?? fallback;
}

export default function ChallengeManagementPage() {
  const { data, isLoading, isError } = useAdminChallenges();
  const toggle = useToggleChallenge();

  const renderList = () => {
    if (isLoading) return <p role="status">Loading challenges…</p>;
    if (isError || !data) return <p role="alert">Could not load challenges.</p>;
    if (data.challenges.length === 0) return <EmptyState message="No challenges found." />;

    return (
      <ul className="flex flex-col gap-2">
        {data.challenges.map((c) => (
          <li
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-m border border-border p-3"
          >
            <div className="flex flex-col">
              <span className="text-m font-semibold">{c.title}</span>
              <span className="text-s text-muted-foreground">
                {c.period === 'WEEKLY' ? 'Weekly' : 'Monthly'} · {c.description}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={toggle.isPending}
                aria-label={`${c.isActive ? 'Deactivate' : 'Activate'} ${c.title}`}
                onClick={() =>
                  toggle.mutate(
                    { challengeId: c.id, isActive: !c.isActive },
                    {
                      onSuccess: () =>
                        toast.success(
                          c.isActive ? 'Challenge deactivated.' : 'Challenge activated.'
                        ),
                      onError: (error) =>
                        toast.error(apiMessage(error, 'Could not update the challenge.')),
                    }
                  )
                }
              >
                {c.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-space-md p-6">
      <h1 className="text-l font-bold">Challenges</h1>
      {renderList()}
    </div>
  );
}
