import AchievementBanner from './AchievementBanner';

// This level is a display convention. The server supplies only the XP balance.
const XP_PER_LEVEL = 100;

export default function XPProgressBar({ totalXP }: { totalXP: number }) {
  const level = Math.floor(Math.max(0, totalXP) / XP_PER_LEVEL) + 1;
  const intoLevel = Math.max(0, totalXP) % XP_PER_LEVEL;

  return (
    <AchievementBanner>
      <section aria-label="Experience points" className="sm:w-[61%]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#b3eae5]">Experience</p>
        <h2 className="mt-1 [word-spacing:.08em] text-3xl font-extrabold sm:text-4xl">
          Level {level}
        </h2>
        <p className="mt-1 text-sm font-medium text-[#d2f4f1]">{totalXP} XP total</p>
        <div
          role="progressbar"
          aria-label="Progress to next level"
          aria-valuemin={0}
          aria-valuemax={XP_PER_LEVEL}
          aria-valuenow={intoLevel}
          className="mt-5 h-2 overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="achievement-fill h-full rounded-full bg-[#ff947e]"
            style={{ width: intoLevel + '%' }}
          />
        </div>
        <p className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-[#dbf8f5]">
          {level * XP_PER_LEVEL - totalXP} XP to level {level + 1}
          <a
            href="#xp-history-heading"
            className="py-1 font-semibold underline underline-offset-4 xl:hidden"
          >
            XP activity
          </a>
        </p>
      </section>
    </AchievementBanner>
  );
}
