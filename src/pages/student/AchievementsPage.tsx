import { ArrowDownLeft, ArrowUpRight, History } from 'lucide-react';
import BadgeCollection, {
  AchievementError,
  AchievementLoading,
} from '@/components/gamification/BadgeCollection';
import StreakFlame from '@/components/gamification/StreakFlame';
import { StudentRouteScope } from '@/components/gamification/StudentScope';
import XPProgressBar from '@/components/gamification/XPProgressBar';
import { useBadgeCatalog, useMyBadges, useMyProgress } from '@/hooks/useGamification';
import type { XPProgress } from '@/types';

const REASON_LABELS: Record<string, string> = {
  CLASS_ATTENDED: 'Class attended',
  ASSESSMENT_COMPLETED: 'Assessment completed',
  STREAK_MILESTONE: 'Streak milestone',
  CHALLENGE_COMPLETED: 'Challenge completed',
  BADGE_AWARDED: 'Badge awarded',
};
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const xpFormat = new Intl.NumberFormat(undefined, { signDisplay: 'exceptZero' });

function RecentActivity({ entries }: { entries: XPProgress['recentEntries'] }) {
  return (
    <section className="overview-panel min-w-0 self-start" aria-labelledby="xp-history-heading">
      <h2
        id="xp-history-heading"
        tabIndex={-1}
        className="scroll-mt-24 flex items-center gap-2 text-lg font-extrabold"
      >
        <History size={20} className="text-primary" />
        Recent XP activity
      </h2>
      {entries.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No XP activity yet.</p>
      ) : (
        <ul className="mt-2 divide-y">
          {entries.map((entry, index) => {
            const Icon = entry.amount < 0 ? ArrowDownLeft : ArrowUpRight;
            return (
              <li
                key={entry.createdAt + index}
                className="flex items-center justify-between gap-2 py-3.5 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {REASON_LABELS[entry.reason] ?? 'Other activity'}
                  </p>
                  <time className="text-xs text-muted-foreground" dateTime={entry.createdAt}>
                    {dateFormat.format(new Date(entry.createdAt))}
                  </time>
                </div>
                <span
                  className={
                    'flex shrink-0 items-center text-[13px] font-semibold tabular-nums ' +
                    (entry.amount < 0
                      ? 'text-[#b84833] dark:text-[#ffab95]'
                      : 'text-[#087578] dark:text-teal-300')
                  }
                >
                  {!!entry.amount && <Icon size={15} />}
                  {xpFormat.format(entry.amount)} XP
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function AchievementsContent({ studentId }: { studentId?: string }) {
  const progress = useMyProgress(studentId);
  const badges = useMyBadges(studentId);
  const catalog = useBadgeCatalog(studentId);
  if (progress.isLoading || badges.isLoading) return <AchievementLoading />;
  if (progress.isError || badges.isError || !progress.data || !badges.data)
    return (
      <AchievementError
        retry={() => {
          void progress.refetch();
          void badges.refetch();
          void catalog.refetch();
        }}
      />
    );
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-5">
      <XPProgressBar totalXP={progress.data.totalXP} />
      <StreakFlame streak={progress.data.streak} />
      <div className="min-w-0 self-start">
        <BadgeCollection earned={badges.data.badges} catalog={catalog} />
      </div>
      <div className="min-w-0 self-start">
        <RecentActivity entries={progress.data.recentEntries} />
      </div>
    </div>
  );
}

export default function AchievementsPage() {
  return (
    <div className="mx-auto max-w-[1260px] space-y-5 text-foreground">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Achievements</h1>
      <StudentRouteScope>
        {(studentId) => <AchievementsContent key={studentId} studentId={studentId} />}
      </StudentRouteScope>
    </div>
  );
}
