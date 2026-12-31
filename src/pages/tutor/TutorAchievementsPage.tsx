import AchievementBanner from '@/components/gamification/AchievementBanner';
import BadgeCollection, {
  AchievementLoading,
  AchievementError,
} from '@/components/gamification/BadgeCollection';
import { useMyBadges, useBadgeCatalog } from '@/hooks/useGamification';

export default function TutorAchievementsPage() {
  const badges = useMyBadges();
  const catalog = useBadgeCatalog();
  const count = badges.data?.badges.length;
  return (
    <div className="mx-auto max-w-[1100px] space-y-5 text-foreground">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Achievements</h1>
      {badges.isLoading ? (
        <AchievementLoading />
      ) : badges.isError || !badges.data ? (
        <AchievementError
          retry={() => {
            void badges.refetch();
            void catalog.refetch();
          }}
        />
      ) : (
        <>
          <AchievementBanner>
            <div className="sm:w-[60%]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#b3eae5]">
                Teaching
              </p>
              <h2 className="mt-2 w-2/3 text-2xl [word-spacing:.08em] font-extrabold sm:w-full sm:text-4xl">
                {count} {count === 1 ? 'badge' : 'badges'} earned
              </h2>
              <p className="mt-4 text-sm text-[#d2f4f1]">
                Explore your teaching milestones and see how to earn each badge.
              </p>
            </div>
          </AchievementBanner>
          <BadgeCollection tutor earned={badges.data.badges} catalog={catalog} />
        </>
      )}
    </div>
  );
}
