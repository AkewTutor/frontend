import { useState } from 'react';
import { Award, RefreshCw } from 'lucide-react';
import type { Badge } from '@/types';
import type { useBadgeCatalog } from '@/hooks/useGamification';
import BadgeGrid from './BadgeGrid';
import LockedBadges from './LockedBadges';

export function AchievementLoading() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading achievements</span>
      <div className="h-48 rounded-2xl bg-muted motion-safe:animate-pulse" />
      <div className="grid gap-4 sm:grid-cols-2">
        {[1, 2].map((key) => (
          <div key={key} className="h-36 rounded-2xl bg-muted motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export function AchievementError({
  retry,
  message = 'Could not load achievements.',
}: {
  retry: () => void;
  message?: string;
}) {
  return (
    <div className="overview-panel text-center">
      <p role="alert" className="font-semibold">
        {message}
      </p>
      <button
        type="button"
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold hover:bg-muted"
        onClick={retry}
      >
        <RefreshCw size={16} /> Try again
      </button>
    </div>
  );
}

export default function BadgeCollection({
  earned,
  catalog,
  tutor = false,
}: {
  earned: Badge[];
  catalog: ReturnType<typeof useBadgeCatalog>;
  tutor?: boolean;
}) {
  const [filter, setFilter] = useState<'All' | 'Earned' | 'Locked'>('All');
  const earnedIds = new Set(earned.map((b) => b.badgeId));
  const locked = catalog.data?.badges.filter((b) => !b.earned && !earnedIds.has(b.badgeId)) ?? [];
  const sorted = [...earned].sort((a, b) => Date.parse(b.earnedAt) - Date.parse(a.earnedAt));
  return (
    <section aria-labelledby="collection-heading" className="overview-panel min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="collection-heading" className="text-lg font-extrabold">
          Badges
        </h2>
        <div
          role="group"
          aria-label="Filter badges"
          className="flex w-full rounded-xl bg-muted p-1 sm:w-auto"
        >
          {(['All', 'Earned', 'Locked'] as const).map((label) => (
            <button
              key={label}
              type="button"
              aria-pressed={label === filter}
              onClick={() => setFilter(label)}
              className="min-h-10 flex-1 whitespace-nowrap rounded-lg px-2 text-[13px] font-semibold text-muted-foreground motion-safe:transition-colors hover:text-foreground aria-pressed:bg-[#087578] aria-pressed:text-white sm:flex-auto sm:px-4 dark:aria-pressed:bg-teal-800"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {filter !== 'Locked' &&
        (earned.length ? (
          <section aria-label="Earned badges" className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground">{earned.length} earned</h3>
            <BadgeGrid badges={sorted} />
          </section>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            <Award className="shrink-0 text-primary" size={24} />
            <p>
              {tutor
                ? 'No badges earned yet. Badges recognize milestones such as teaching sessions, publishing quizzes, and reliability.'
                : 'No badges earned yet. Badges recognize milestones such as completing your first class, building a streak, and finishing challenges.'}
            </p>
          </div>
        ))}
      {filter !== 'Earned' &&
        (catalog.isLoading ? (
          <p role="status" className="text-sm text-muted-foreground">
            Loading locked badges...
          </p>
        ) : catalog.isError || !catalog.data ? (
          <AchievementError
            message="Could not load locked badges."
            retry={() => catalog.refetch()}
          />
        ) : locked.length ? (
          <LockedBadges badges={locked} />
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            No locked badges to show.
          </p>
        ))}
    </section>
  );
}
