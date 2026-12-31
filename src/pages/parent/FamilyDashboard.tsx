import LearningMetrics from '@/components/common/LearningMetrics';
import { studentPath } from '@/lib/studentPath';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  ShieldCheck,
  UserRoundPlus,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { ROUTES } from '@/constants';
import { useMyRelationships } from '@/hooks/useGuardianship';
import { useUpcomingSessions } from '@/hooks/useSessions';
import { useMyProgress } from '@/hooks/useGamification';
import { useNextPaymentDue } from '@/hooks/useNextPaymentDue';
import { useAssessmentHistory } from '@/hooks/useAssessmentQuiz';
import { dueMessage } from '@/components/payments/NextPaymentDue';
import { formatSessionWindow, formatLabel } from '@/utils/sessionTime';
import LessonArt from '@/components/student/LessonArt';
import ScoreChart from '@/components/student/ScoreChart';
import WeekSchedule from '@/components/student/WeekSchedule';

function Retry({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-sm">
      {message}
      <button
        type="button"
        className="min-h-10 font-semibold text-[var(--dashboard-link)] underline"
        onClick={retry}
      >
        Try again
      </button>
    </div>
  );
}

function StudentOverview({ studentId, name }: { studentId: string; name: string }) {
  const schedule = useUpcomingSessions({ studentId, upcoming: true, limit: 100 });
  const completed = useUpcomingSessions({ studentId, status: 'COMPLETED', limit: 1 });
  const payment = useNextPaymentDue(studentId);
  const history = useAssessmentHistory({ studentId });
  const progress = useMyProgress(studentId);
  const scoped = (path: string) => studentPath(path, studentId);
  const learning = scoped(ROUTES.STUDENT_UPCOMING_CLASSES);
  const payments = scoped(ROUTES.PAYMENTS);
  const assessments = scoped(ROUTES.PARENT_ASSESSMENT_HISTORY);
  const sessions = schedule.isError ? [] : (schedule.data?.sessions ?? []);
  const next = sessions[0];
  const items = payment.isError ? [] : (payment.data?.items ?? []);
  const paused = items.some((item) => item.status === 'PAUSED');
  const scores = (history.isError ? [] : (history.data?.history ?? []))
    .filter(
      (row) => row.studentId === studentId && !row.supersededAt && !row.quizDeleted && row.total > 0
    )
    .map((row) => ({
      title: row.quizTitle || 'Weekly quiz',
      date: new Date(row.submittedAt),
      value: (100 * row.score) / row.total,
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const latest = scores.at(-1);
  const metrics = [
    {
      label: 'Lessons',
      value: completed.isError ? null : completed.data?.total,
      detail: completed.isError ? 'Unavailable' : 'Completed',
      icon: Video,
      color: 'bg-[#e7f4f3] text-[#087F83] dark:text-teal-300',
    },
    {
      label: 'Streak',
      value: progress.isError ? null : progress.data?.streak?.currentStreakDays,
      detail: progress.isError ? 'Unavailable' : 'Days in a row',
      icon: Flame,
      color: 'bg-[#fff0eb] text-[#b5462e] dark:text-[#ff987f]',
    },
    {
      label: 'Last quiz',
      value: latest ? Math.round(latest.value) + '%' : null,
      detail: history.isError
        ? 'Unavailable'
        : history.isLoading
          ? 'Loading...'
          : (latest?.title ?? 'No scores yet'),
      icon: ClipboardCheck,
      color: 'bg-[#efeafa] text-[#7153be] dark:text-violet-300',
    },
  ];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,30%)]">
      <div className="contents lg:block lg:space-y-5">
        {schedule.isLoading || payment.isLoading ? (
          <div className="h-52 rounded-2xl bg-muted motion-safe:animate-pulse" role="status">
            <span className="sr-only">Loading class details</span>
          </div>
        ) : (
          <section className="lesson-feature overflow-hidden rounded-2xl text-white">
            <LessonArt variant="parent" />
            <div className="lesson-copy px-5 py-6 sm:px-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[.12em] uppercase">
                {paused ? <Wallet size={15} /> : <CalendarDays size={15} />}
                {paused ? 'Payment needed' : next ? 'Next class' : 'Class schedule'}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-[1.75rem]">
                {paused
                  ? 'Classes are paused'
                  : next
                    ? next.subjectName || 'Upcoming class'
                    : schedule.isError
                      ? 'Schedule unavailable'
                      : 'No upcoming classes'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/90 [overflow-wrap:anywhere]">
                {paused
                  ? 'Review the outstanding payment for ' + name + ' to resume classes.'
                  : next
                    ? [
                        next.tutorName,
                        formatLabel(next.format),
                        formatSessionWindow(next.scheduledStart, next.scheduledEnd),
                      ]
                        .filter(Boolean)
                        .join(' \u00b7 ')
                    : schedule.isError
                      ? 'Check class access and try again.'
                      : 'Confirmed classes for ' + name + ' will appear here.'}
              </p>
              <Link
                to={paused ? payments : learning}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#ff8875] px-4 text-sm font-bold text-[#003b46] hover:bg-[#ffa393] focus-visible:outline-white"
              >
                {paused ? 'View payments' : 'View classes'}
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        )}
        <LearningMetrics metrics={metrics} />
        <div className="order-3 space-y-3">
          {history.isError ? (
            <section className="overview-panel">
              <Retry message="Could not load assessments." retry={history.refetch} />
            </section>
          ) : (
            <ScoreChart
              scores={scores}
              loading={history.isLoading}
              error={false}
              emptyMessage="Graded quizzes will appear here."
            />
          )}
          <Link
            className="flex min-h-12 items-center gap-3 rounded-xl border bg-card p-4 text-sm font-semibold hover:border-[#087f83]"
            to={assessments}
          >
            <BookOpen size={19} className="text-[var(--dashboard-link)]" />
            Assessment history
            <ArrowRight size={16} className="ml-auto" />
          </Link>
        </div>
      </div>
      <div className="contents lg:block lg:space-y-5">
        <div className="order-2">
          {schedule.isError ? (
            <section className="overview-panel">
              <Retry message="Could not load classes." retry={schedule.refetch} />
            </section>
          ) : schedule.isLoading ? (
            <p role="status">Loading schedule...</p>
          ) : (
            <WeekSchedule
              sessions={sessions}
              total={schedule.data?.total ?? 0}
              scheduleUrl={learning}
            />
          )}
        </div>
        <section className="overview-panel order-1">
          <div className="panel-heading">
            <h2>Payments</h2>
            <Link to={payments}>
              Manage <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {payment.isLoading ? (
              <p role="status">Loading payments...</p>
            ) : payment.isError ? (
              <Retry message="Could not load payments." retry={payment.refetch} />
            ) : items.length ? (
              items.map((item) => (
                <div
                  key={item.cohortMembershipId}
                  className={
                    'flex items-start gap-3 rounded-xl p-3 text-sm dark:bg-transparent dark:px-0 dark:py-1 dark:text-foreground ' +
                    (item.status === 'OK'
                      ? 'bg-[#e7f4f3] text-[#12535b]'
                      : 'bg-[#fff0eb] text-[#823624]')
                  }
                >
                  {item.status === 'OK' ? (
                    <CheckCircle2 className="shrink-0 dark:text-teal-300" size={19} />
                  ) : (
                    <Wallet className="shrink-0 dark:text-[#ff987f]" size={19} />
                  )}
                  <div>
                    <strong>{dueMessage(item)}</strong>
                    {item.status !== 'PAUSED' && (
                      <p className="mt-1 text-xs">
                        {new Date(item.nextPaymentDate).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming payment dates.</p>
            )}
            <Link
              to={scoped(ROUTES.PAYMENT_HISTORY)}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--dashboard-link)]"
            >
              Payment history <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function FamilyDashboard() {
  const relationships = useMyRelationships();
  const [params, setParams] = useSearchParams();
  const active = (relationships.data?.relationships ?? []).filter((row) => row.status === 'ACTIVE');
  const requested = params.get('studentId');
  const selected = requested ? active.find((row) => row.studentId === requested) : active[0];
  if (!relationships.isError && !requested && selected) {
    return <Navigate replace to={studentPath(ROUTES.PARENT_HOME, selected.studentId)} />;
  }
  const label = (index: number) => active[index].studentName?.trim() || 'Student ' + (index + 1);
  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">Family overview</h1>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
            Classes, progress and payments
          </p>
        </div>
        <Link
          to={ROUTES.PARENT_ADD_STUDENT}
          aria-label="Add student"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border bg-card px-3 sm:px-4 text-sm font-semibold hover:border-[#087f83]"
        >
          <UserRoundPlus size={17} className="text-[var(--dashboard-link)]" />
          <span className="hidden sm:inline">Add student</span>
        </Link>
      </header>
      {relationships.isLoading ? (
        <p role="status">Loading linked students...</p>
      ) : relationships.isError ? (
        <section className="overview-panel">
          <Retry message="Could not load linked students." retry={relationships.refetch} />
        </section>
      ) : !active.length ? (
        <section className="overview-panel flex flex-col items-center gap-3 text-center">
          <Users size={32} className="mt-5 text-[var(--dashboard-link)]" />
          <h2 className="text-xl font-bold">No active student links</h2>
          <p className="text-sm text-muted-foreground">
            Add a student or check your guardian invitations to get started.
          </p>
          <Link
            to={ROUTES.PARENT_GUARDIAN_SETTINGS}
            className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--dashboard-link)]"
          >
            Guardian settings <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Linked students"
          >
            {active.map((row, index) => (
              <button
                type="button"
                key={row.id}
                aria-pressed={row.studentId === selected?.studentId}
                onClick={() => setParams({ studentId: row.studentId })}
                className="flex min-h-12 max-w-full items-center gap-2 rounded-full border bg-card py-1.5 pr-4 pl-2 text-sm font-semibold hover:border-[#087f83] aria-pressed:border-[#087f83] aria-pressed:bg-[#e6f4f3] aria-pressed:text-[#00595e]"
              >
                <span
                  aria-hidden="true"
                  className={
                    'grid size-8 shrink-0 place-items-center rounded-full ' +
                    (index % 2 ? 'bg-[#efeafa] text-[#6849a4]' : 'bg-[#c9eae6] text-[#00595e]')
                  }
                >
                  {label(index).slice(0, 1).toUpperCase()}
                </span>
                <span className="truncate">{label(index)}</span>
              </button>
            ))}
            <Link
              to={ROUTES.PARENT_GUARDIAN_SETTINGS}
              aria-label="Guardian settings"
              className="inline-flex min-h-11 min-w-11 justify-center items-center gap-2 text-sm font-semibold text-[var(--dashboard-link)] ml-auto"
            >
              <ShieldCheck size={17} />
              <span className="hidden sm:inline">Guardian settings</span>
            </Link>
          </div>
          {selected ? (
            <StudentOverview
              key={selected.studentId}
              studentId={selected.studentId}
              name={label(active.indexOf(selected))}
            />
          ) : (
            <p role="alert" className="overview-panel">
              This student is unavailable. Choose an active student above.
            </p>
          )}
        </>
      )}
    </div>
  );
}
