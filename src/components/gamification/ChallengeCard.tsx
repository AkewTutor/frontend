import { CalendarClock, CheckCircle2, ClipboardCheck, Flag, Video, Zap } from 'lucide-react';
import type { Challenge, ChallengeProgress } from '@/types';

const deadline = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function appearance(title: string) {
  if (/classes/i.test(title))
    return {
      Icon: Video,
      tone: 'text-[#087578] bg-[#e2f5f2] dark:text-teal-300',
      fill: 'bg-[#087f83] dark:bg-teal-400',
    };
  if (/quizzes/i.test(title))
    return {
      Icon: ClipboardCheck,
      tone: 'text-[#7052c5] bg-[#f0ecff] dark:text-[#c2afff]',
      fill: 'bg-[#8165d6] dark:bg-[#bba6ff]',
    };
  if (/\bXP\b/i.test(title))
    return {
      Icon: Zap,
      tone: 'text-[#bf492e] bg-[#fff0e9] dark:text-[#ff9f89]',
      fill: 'bg-[#e5745e] dark:bg-[#ff9982]',
    };
  return { Icon: Flag, tone: 'text-primary bg-muted', fill: 'bg-primary' };
}

export default function ChallengeCard({
  challenge,
  progress,
}: {
  challenge: Challenge;
  progress: ChallengeProgress | undefined;
}) {
  const completed = Boolean(progress?.completedAt);
  const target = challenge.targetValue;
  // A completed challenge stays at its target even if the ledger changes.
  const value = completed ? target : Math.min(Math.max(progress?.progressValue ?? 0, 0), target);
  const percent = target > 0 ? (value / target) * 100 : 0;
  const { Icon, tone, fill } = appearance(challenge.title);
  return (
    <article className="overview-panel flex h-full min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span
          aria-hidden="true"
          className={
            'grid size-10 shrink-0 place-items-center rounded-xl dark:size-7 dark:bg-transparent ' +
            tone
          }
        >
          <Icon size={22} />
        </span>
        {completed ? (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#087578] dark:text-teal-300">
            <CheckCircle2 size={16} />
            Completed
          </span>
        ) : (
          <span className="text-xs font-medium text-muted-foreground">
            {value > 0 ? 'In progress' : 'Not started'}
          </span>
        )}
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-extrabold">{challenge.title}</h3>
        {challenge.description && (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {challenge.description}
          </p>
        )}
      </div>
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm font-semibold tabular-nums">
          <span>
            {value} / {target}
          </span>
          <span className="text-xs text-muted-foreground">
            {value < target ? Math.min(99, Math.round(percent)) : Math.round(percent)}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={challenge.title + ' progress'}
          aria-valuemin={0}
          aria-valuemax={target}
          aria-valuenow={value}
          className="h-2 overflow-hidden rounded-full bg-[#e6edef] dark:bg-[#314a52]"
        >
          <div
            className={'challenge-fill h-full rounded-full ' + fill}
            style={{ width: percent + '%' }}
          />
        </div>
      </div>
      <div className="flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
        <CalendarClock size={15} className="shrink-0" />
        <span>
          Ends{' '}
          <time dateTime={challenge.endsAt}>{deadline.format(new Date(challenge.endsAt))}</time>
        </span>
      </div>
    </article>
  );
}
