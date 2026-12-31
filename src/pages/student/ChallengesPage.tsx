import { useState } from 'react';
import { CalendarDays, Flag, RefreshCw } from 'lucide-react';
import { isAxiosError } from 'axios';

import ChallengeCard from '@/components/gamification/ChallengeCard';
import ChallengeSummit from '@/components/gamification/ChallengeSummit';
import { StudentRouteScope } from '@/components/gamification/StudentScope';
import { useActiveChallenges, useMyChallengeProgress } from '@/hooks/useChallenges';
import type { Challenge } from '@/types';

const periods = { WEEKLY: 'Weekly', MONTHLY: 'Monthly' } as const;
const options = ['WEEKLY', 'MONTHLY'] as const;
type Period = Challenge['period'] | 'ALL';

function ChallengesContent({ studentId }: { studentId?: string }) {
  const active = useActiveChallenges();
  const mine = useMyChallengeProgress(studentId);
  const [period, setPeriod] = useState<Period>('ALL');

  if (active.isLoading || mine.isLoading)
    return (
      <div role="status" className="space-y-5">
        <span className="sr-only">Loading challenges</span>
        <div className="h-44 rounded-2xl bg-muted motion-safe:animate-pulse" />
        <div className="grid gap-4 sm:grid-cols-2 min-[740px]:grid-cols-3">
          {[1, 2, 3].map((key) => (
            <div key={key} className="h-56 rounded-2xl bg-muted motion-safe:animate-pulse" />
          ))}
        </div>
      </div>
    );

  if (active.isError || mine.isError || !active.data || !mine.data) {
    const denied = [active.error, mine.error].some(
      (error) => isAxiosError(error) && error.response?.status === 403
    );
    return (
      <div className="overview-panel text-center">
        <p role="alert" className="py-4 font-semibold">
          {denied ? 'You do not have access to these challenges.' : 'Could not load challenges.'}
        </p>
        <button
          type="button"
          onClick={() => {
            void active.refetch();
            void mine.refetch();
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold hover:bg-muted"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  const { challenges } = active.data;
  if (!challenges.length)
    return (
      <div role="status" className="overview-panel text-center">
        <Flag className="mx-auto mt-8 text-primary" size={38} />
        <h2 className="mt-4 text-lg font-bold">No active challenges this period.</h2>
        <p className="mt-2 mb-8 text-sm text-muted-foreground">
          New weekly and monthly challenges will appear here.
        </p>
      </div>
    );

  const byId = new Map(mine.data.progress.map((p) => [p.challengeId, p]));
  const visible = challenges.filter((ch) => period === 'ALL' || ch.period === period);
  const completed = visible.filter((ch) => byId.get(ch.id)?.completedAt).length;
  const underway = visible.filter((ch) => {
    const progress = byId.get(ch.id);
    return progress && !progress.completedAt && progress.progressValue > 0;
  }).length;

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Challenge period"
        className="flex w-full rounded-xl border bg-card p-1 sm:absolute sm:top-0 sm:right-0 sm:w-auto"
      >
        {(['ALL', ...options] as const).map((item) => (
          <button
            type="button"
            key={item}
            aria-pressed={item === period}
            onClick={() => setPeriod(item)}
            className="min-h-10 flex-1 whitespace-nowrap rounded-lg px-2 text-[13px] font-semibold text-muted-foreground motion-safe:transition-colors hover:text-foreground aria-pressed:bg-[#087578] aria-pressed:text-white sm:flex-auto sm:px-5 dark:aria-pressed:bg-teal-800"
          >
            {item === 'ALL' ? 'All' : periods[item]}
          </button>
        ))}
      </div>
      {!visible.length ? (
        <div role="status" className="overview-panel text-center">
          <CalendarDays className="mx-auto mt-4 text-primary" size={30} />
          <p className="my-3 font-semibold">
            No active {period === 'WEEKLY' ? 'weekly' : 'monthly'} challenges.
          </p>
          <button
            type="button"
            className="min-h-11 text-sm font-semibold text-[var(--dashboard-link)] hover:underline"
            onClick={() => setPeriod('ALL')}
          >
            Show all challenges
          </button>
        </div>
      ) : (
        <>
          <section
            aria-label="Challenge progress"
            aria-live="polite"
            className="challenge-summary rounded-2xl px-5 py-6 text-white sm:px-7 sm:py-7"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-[#b3eae5]">
              {period === 'ALL' ? 'Overall' : periods[period]} progress
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {completed} of {visible.length} completed
            </p>
            <div className="mt-4 flex flex-col gap-1.5 text-[13px] font-medium text-[#e5f9f7] sm:flex-row sm:gap-5">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#ff9886]" />
                {underway} in progress
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#96deda]" />
                {visible.length - completed - underway} not started
              </span>
            </div>
            <ChallengeSummit />
          </section>
          {options.map((key) => {
            const group = visible.filter((ch) => ch.period === key);
            if (!group.length) return null;
            return (
              <section key={key} aria-labelledby={key + '-heading'} className="space-y-3">
                <h2 id={key + '-heading'} className="text-lg font-extrabold">
                  {periods[key]} challenges
                </h2>
                <ul className="grid gap-4 sm:grid-cols-2 min-[740px]:grid-cols-3">
                  {group.map((challenge) => (
                    <li key={challenge.id} className="min-w-0">
                      <ChallengeCard challenge={challenge} progress={byId.get(challenge.id)} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}

export default function ChallengesPage() {
  return (
    <div className="relative mx-auto max-w-[1260px] space-y-4 text-foreground">
      <h1 className="flex items-center text-2xl font-extrabold sm:min-h-[50px] sm:pr-64 sm:text-3xl">
        Challenges
      </h1>
      <StudentRouteScope>
        {(studentId) => <ChallengesContent key={studentId} studentId={studentId} />}
      </StudentRouteScope>
    </div>
  );
}
