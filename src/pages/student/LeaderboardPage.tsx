import CardArtMotion from '@/components/common/CardArtMotion';
import { useState } from 'react';
import { isAxiosError } from 'axios';
import { ArrowRight, RefreshCw, Trophy, Zap } from 'lucide-react';
import LeaderboardTable from '@/components/gamification/LeaderboardTable';
import { StudentRouteScope } from '@/components/gamification/StudentScope';
import { useLeaderboard } from '@/hooks/useGamification';
import type { Leaderboard } from '@/types';

type Period = Leaderboard['period'];
const periods = { WEEKLY: 'Weekly', MONTHLY: 'Monthly' } as const;

function Board({
  period,
  studentId,
  onSwitch,
}: {
  period: Period;
  studentId?: string;
  onSwitch: () => void;
}) {
  const { data, isLoading, isError, error, refetch } = useLeaderboard(period, studentId);
  if (isLoading)
    return (
      <div role="status" className="space-y-5 motion-safe:animate-pulse">
        <span className="sr-only">Loading leaderboard</span>
        <div className="h-44 rounded-2xl bg-muted" />
        <div className="h-72 rounded-2xl bg-muted" />
      </div>
    );
  if (isError || !data)
    return (
      <div className="overview-panel text-center">
        <p role="alert" className="my-4 font-semibold">
          {isAxiosError(error) && error.response?.status === 403
            ? 'This leaderboard is unavailable for your account.'
            : 'Could not load the leaderboard.'}
        </p>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold hover:bg-muted"
          onClick={() => refetch()}
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  const { grade, rankings, callerRank } = data;
  const current = callerRank > 0 ? rankings.find((row) => row.rank === callerRank) : undefined;
  const parent = !!studentId;
  return (
    <div className="space-y-5">
      <section
        aria-live="polite"
        className="relative isolate flex min-h-44 items-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#003b46] to-[#087679] px-5 py-6 text-white sm:px-8"
      >
        <div className="w-[68%]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#b4ede7]">
            Grade {grade} &middot; {periods[period]}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {callerRank > 0
              ? (parent ? 'Student rank' : 'Your rank') + ' #' + callerRank
              : 'No rank yet'}
          </h2>
          {current ? (
            <p className="mt-3 flex items-center gap-1.5 font-semibold">
              <Zap size={18} className="text-[#ffca78]" />
              {current.xp} XP {period === 'WEEKLY' ? 'this week' : 'this month'}
            </p>
          ) : (
            <p className="mt-3 text-sm text-[#d2f4f1]">
              {parent ? 'Student' : 'Personal'} rankings are based on XP earned this{' '}
              {period === 'WEEKLY' ? 'week' : 'month'}.
            </p>
          )}
        </div>
        <CardArtMotion>
          <div
            aria-hidden="true"
            className="absolute right-[4%] grid aspect-square w-[28%] max-w-44 place-items-center rounded-full border border-white/15 bg-white/5 sm:right-[8%]"
          >
            <div className="card-orbit absolute inset-[12%] rounded-full border border-dashed border-white/25" />
            <Trophy
              className="leaderboard-cup size-[56%] -rotate-6 fill-[#f8b545] text-[#ffdf8e] drop-shadow-[0_5px_0_#b9662f]"
              strokeWidth={1.6}
            />
            <span className="card-spark absolute top-[6%] right-[10%] text-2xl text-[#ff9986]">
              ✦
            </span>
            <span className="card-spark card-spark-late absolute bottom-[18%] left-[8%] text-xl text-[#99efdc]">
              ✦
            </span>
          </div>
        </CardArtMotion>
      </section>
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-5 sm:px-7">
          <h2 className="text-lg font-extrabold">Grade {grade} rankings</h2>
          <span className="text-sm text-muted-foreground">
            {rankings.length} {rankings.length === 1 ? 'student' : 'students'}
          </span>
        </div>
        <LeaderboardTable rankings={rankings} callerRank={callerRank} parent={parent} />
        {!rankings.length && (
          <div className="mt-4 mb-8 text-center">
            <button
              onClick={onSwitch}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087578] px-4 text-sm font-semibold text-white hover:bg-[#005c60]"
            >
              View {period === 'WEEKLY' ? 'monthly' : 'weekly'} rankings <ArrowRight size={16} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<Period>('WEEKLY');
  return (
    <div className="mx-auto max-w-[1000px] space-y-5 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Leaderboard</h1>
        <div
          role="group"
          aria-label="Period"
          className="flex w-full rounded-xl border bg-card p-1 sm:w-auto"
        >
          {(['WEEKLY', 'MONTHLY'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={period === option}
              onClick={() => setPeriod(option)}
              className="min-h-10 flex-1 rounded-lg px-5 text-sm font-semibold text-muted-foreground motion-safe:transition-colors hover:text-foreground aria-pressed:bg-[#087578] aria-pressed:text-white dark:aria-pressed:bg-teal-800"
            >
              {periods[option]}
            </button>
          ))}
        </div>
      </header>
      <StudentRouteScope>
        {(studentId) => (
          <Board
            period={period}
            studentId={studentId}
            onSwitch={() => setPeriod(period === 'WEEKLY' ? 'MONTHLY' : 'WEEKLY')}
          />
        )}
      </StudentRouteScope>
    </div>
  );
}
