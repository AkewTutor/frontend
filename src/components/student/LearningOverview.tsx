import { Link } from 'react-router-dom';
import { ArrowRight, Award, ChartLine, ClipboardCheck, Flame, Video } from 'lucide-react';
import { ROUTES } from '@/constants';
import { useMyBadges, useMyProgress } from '@/hooks/useGamification';
import { useQuizzesForCohort } from '@/hooks/useAssessmentQuiz';
import { useUpcomingSessions, type SessionListItem } from '@/hooks/useSessions';
import SessionCard from '@/components/class-delivery/SessionCard';
import WeekSchedule from './WeekSchedule';
import ScoreChart from './ScoreChart';
import { average } from './scores';
import type { ReactNode } from 'react';

interface Props {
  cohortId?: string;
  sessions: SessionListItem[];
  total: number;
  hero: ReactNode;
  links: ReactNode;
}

function Milestones() {
  const badges = useMyBadges();
  const badge = badges.data?.badges[0];
  return (
    <section className="overview-panel">
      <div className="panel-heading">
        <h2>Milestones</h2>
        <Link to={ROUTES.STUDENT_ACHIEVEMENTS}>
          All <ArrowRight size={15} />
        </Link>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#fff0eb] p-3 text-[#473430]">
        <Award className="shrink-0 text-[#be583c]" size={24} />
        <div className="text-xs">
          {badge ? (
            <>
              <strong className="block text-sm">{badge.name}</strong>
              {badge.description}
            </>
          ) : badges.isLoading ? (
            'Loading badges...'
          ) : badges.isError ? (
            'Badges unavailable.'
          ) : (
            'Earned badges will appear here.'
          )}
        </div>
      </div>
    </section>
  );
}

export default function LearningOverview({ cohortId, sessions, total, hero, links }: Props) {
  const completed = useUpcomingSessions({ status: 'COMPLETED', limit: 1 });
  const progress = useMyProgress();
  const assessments = useQuizzesForCohort(cohortId);
  const quizzes = assessments.data?.quizzes ?? [];
  const scores = quizzes
    .flatMap((quiz) => {
      const attempt = quiz.myAttempt;
      return attempt && attempt.total > 0
        ? [
            {
              title: quiz.title || 'Weekly quiz',
              date: new Date(attempt.submittedAt),
              value: (100 * attempt.score) / attempt.total,
            },
          ]
        : [];
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const mean = average(scores);
  const metrics = [
    {
      label: 'Lessons',
      value: completed.data?.total,
      detail: completed.isError ? 'Unavailable' : 'Completed',
      icon: Video,
      color: 'bg-[#e6f4f3] text-[#087F83]',
    },
    {
      label: 'Streak',
      value: progress.data?.streak?.currentStreakDays,
      detail: progress.isError ? 'Unavailable' : 'Days in a row',
      icon: Flame,
      color: 'bg-[#fff0eb] text-[#c75638]',
    },
    {
      label: 'Avg. score',
      value: mean === null ? null : mean + '%',
      detail: assessments.isError
        ? 'Unavailable'
        : assessments.isLoading
          ? 'Loading...'
          : scores.length + ' graded ' + (scores.length === 1 ? 'quiz' : 'quizzes'),
      icon: ChartLine,
      color: 'bg-[#efeafa] text-[#7153be]',
    },
  ];
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(286px,27%)]">
      <div className="contents lg:block lg:space-y-5">
        {hero}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {metrics.map(({ label, value, detail, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl border bg-card p-2.5 sm:p-4">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center text-xs font-semibold text-muted-foreground">
                <span className={'grid size-8 place-items-center rounded-xl ' + color}>
                  <Icon size={17} />
                </span>
                {label}
              </div>
              <strong className="mt-2 block text-2xl tracking-tight sm:text-3xl">
                {value ?? '\u2014'}
              </strong>
              <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">{detail}</p>
            </div>
          ))}
        </div>
        <div className="order-2">
          <ScoreChart scores={scores} loading={assessments.isLoading} error={assessments.isError} />
        </div>
        {sessions.length > 0 && (
          <section className="order-1 space-y-3">
            <div className="panel-heading">
              <h2>My learning</h2>
              <Link to={ROUTES.STUDENT_UPCOMING_CLASSES}>
                View learning <ArrowRight size={15} />
              </Link>
            </div>
            {sessions.slice(0, 3).map((session, index) => (
              <SessionCard key={session.id} session={session} overview isNext={index === 0} />
            ))}
          </section>
        )}
        <div className="order-5">{links}</div>
      </div>
      <div className="contents lg:block lg:space-y-5">
        <WeekSchedule sessions={sessions} total={total} />
        <section className="overview-panel order-3">
          <div className="panel-heading">
            <h2>Assessments</h2>
            <Link to={ROUTES.STUDENT_PROGRESS}>
              View all <ArrowRight size={15} />
            </Link>
          </div>
          {quizzes.slice(0, 3).map(({ id, title, myAttempt }) => (
            <Link
              key={id}
              to={ROUTES.STUDENT_PROGRESS}
              className="mt-3 flex items-center gap-2 border-b pb-3 last:border-0 last:pb-0 hover:underline"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#efeafa] text-[#705ab4]">
                <ClipboardCheck size={17} />
              </span>
              <div className="min-w-0 flex-1 text-xs text-muted-foreground">
                <strong className="block text-sm text-foreground">{title || 'Weekly quiz'}</strong>
                {myAttempt ? 'Graded' : 'Not submitted'}
              </div>
              {myAttempt && myAttempt.total > 0 && (
                <strong className="rounded-lg bg-[#e6f4f3] px-2 py-1 text-xs text-[#00696b]">
                  {Math.round((100 * myAttempt.score) / myAttempt.total)}%
                </strong>
              )}
            </Link>
          ))}
          {!quizzes.length && (
            <p className="mt-4 text-sm text-muted-foreground">
              {assessments.isLoading
                ? 'Loading assessments...'
                : assessments.isError
                  ? 'Assessments unavailable.'
                  : 'No assessments yet.'}
            </p>
          )}
        </section>
        <div className="order-4">
          <Milestones />
        </div>
      </div>
    </div>
  );
}
