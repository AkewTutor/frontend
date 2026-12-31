import { Flame, Trophy } from 'lucide-react';
import type { XPProgress } from '@/types';

export default function StreakFlame({
  streak,
  totalXP,
}: {
  streak: XPProgress['streak'];
  totalXP?: number;
}) {
  const { currentStreakDays: current, longestStreakDays: best } = streak;
  return (
    <section
      aria-label="Streak"
      className="overview-panel flex flex-col justify-center gap-4 sm:max-xl:flex-row sm:max-xl:flex-wrap sm:max-xl:items-center sm:max-xl:justify-between"
    >
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        <Flame className="text-[#e76248] dark:text-[#ff9986]" size={22} /> Learning streak
      </h2>
      <dl className="flex flex-wrap gap-y-3 divide-x sm:max-xl:flex-1 sm:max-xl:max-w-72">
        {(
          [
            ['Current', current],
            ['Longest', best],
            ...(totalXP === undefined ? [] : [['Total XP', totalXP]]),
          ] as const
        ).map(([title, value]) => (
          <div
            key={title}
            className="flex min-w-24 flex-1 flex-col-reverse gap-0.5 px-4 first:pl-0 last:pr-0"
          >
            <dt className="text-xs font-medium text-muted-foreground">{title}</dt>
            <dd className="text-2xl font-bold">
              {value}
              {title !== 'Total XP' && (
                <span className="text-xs font-medium"> {value === 1 ? 'day' : 'days'}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {current === 0 ? (
        <p className="text-xs text-muted-foreground">Attend a class to start a streak.</p>
      ) : (
        current === best && (
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Trophy size={15} className="text-amber-600 dark:text-amber-300" />
            Personal best
          </p>
        )
      )}
    </section>
  );
}
