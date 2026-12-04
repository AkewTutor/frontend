import { faMedal } from '@fortawesome/free-solid-svg-icons';

import EmptyState from '@/components/common/EmptyState';
import BadgeGrid from '@/components/gamification/BadgeGrid';
import LockedBadges from '@/components/gamification/LockedBadges';
import { useBadgeCatalog, useMyBadges } from '@/hooks/useGamification';

export default function TutorAchievementsPage() {
  const badges = useMyBadges();
  const catalog = useBadgeCatalog();
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-space-md p-6">
      <h1 className="text-l font-bold">Achievements</h1>
      {badges.isLoading ? (
        <p role="status">Loading…</p>
      ) : badges.isError || !badges.data ? (
        <p role="alert">Could not load achievements.</p>
      ) : (
        <>
          {badges.data.badges.length === 0 ? (
            <EmptyState
              icon={faMedal}
              message="No badges earned yet. Badges recognize milestones such as teaching sessions, publishing quizzes, and reliability."
            />
          ) : (
            <BadgeGrid badges={badges.data.badges} />
          )}
          <LockedBadges badges={(catalog.data?.badges ?? []).filter((b) => !b.earned)} />
        </>
      )}
    </div>
  );
}
