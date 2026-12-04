import BadgeGrid from '@/components/gamification/BadgeGrid';
import StreakFlame from '@/components/gamification/StreakFlame';
import StudentScope from '@/components/gamification/StudentScope';
import XPProgressBar from '@/components/gamification/XPProgressBar';
import LockedBadges from '@/components/gamification/LockedBadges';
import { useBadgeCatalog, useMyBadges, useMyProgress } from '@/hooks/useGamification';

const REASON_LABELS: Record<string, string> = {
  CLASS_ATTENDED: 'Class attended',
  ASSESSMENT_COMPLETED: 'Assessment completed',
  STREAK_MILESTONE: 'Streak milestone',
  CHALLENGE_COMPLETED: 'Challenge completed',
  BADGE_AWARDED: 'Badge awarded',
};
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const xpFormat = new Intl.NumberFormat(undefined, { signDisplay: 'exceptZero' });

function AchievementsContent({ studentId }: { studentId: string | undefined }) {
  const progress = useMyProgress(studentId);
  const badges = useMyBadges(studentId);
  const catalog = useBadgeCatalog(studentId);

  if (progress.isLoading || badges.isLoading) return <p role="status">Loading…</p>;
  if (progress.isError || badges.isError || !progress.data || !badges.data) {
    return <p role="alert">Could not load achievements.</p>;
  }

  return (
    <div className="flex flex-col gap-space-lg">
      <XPProgressBar totalXP={progress.data.totalXP} />
      <StreakFlame streak={progress.data.streak} totalXP={progress.data.totalXP} />
      <section className="space-y-2" aria-labelledby="xp-history-heading">
        <h2 id="xp-history-heading" className="text-m font-semibold">
          Recent XP activity
        </h2>
        {progress.data.recentEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No XP activity yet.</p>
        ) : (
          <ul className="divide-y rounded-md border">
            {progress.data.recentEntries.map((entry, index) => (
              <li
                key={`${entry.createdAt}-${index}`}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{REASON_LABELS[entry.reason] ?? 'Other activity'}</p>
                  <time className="text-sm text-muted-foreground" dateTime={entry.createdAt}>
                    {dateFormat.format(new Date(entry.createdAt))}
                  </time>
                </div>
                <span className="shrink-0 font-semibold tabular-nums">
                  {xpFormat.format(entry.amount)} XP
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-space-md">
        <h2 className="text-m font-semibold">Badges</h2>
        <BadgeGrid badges={badges.data.badges} />
        <LockedBadges badges={(catalog.data?.badges ?? []).filter((b) => !b.earned)} />
      </section>
    </div>
  );
}

export default function AchievementsPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-space-md p-6">
      <h1 className="text-l font-bold">Achievements</h1>
      <StudentScope>{(studentId) => <AchievementsContent studentId={studentId} />}</StudentScope>
    </div>
  );
}
