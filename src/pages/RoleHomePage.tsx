import TutorDashboard from './tutor/TutorDashboard';
import FamilyDashboard from './parent/FamilyDashboard';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';

import AttendancePrompts from '@/components/class-delivery/AttendancePrompts';
import LessonArt from '@/components/student/LessonArt';
import LearningOverview from '@/components/student/LearningOverview';
import { useNextPaymentDue } from '@/hooks/useNextPaymentDue';
import { formatLabel, formatSessionWindow } from '@/utils/sessionTime';
import { Video, BookOpen, Search, ChartNoAxesCombined } from 'lucide-react';
import PaymentDueBanner from '@/components/payments/PaymentDueBanner';
import { ROUTES } from '@/constants';
import { useMyCohorts } from '@/hooks/useCohort';
import { useMyMatchRequests } from '@/hooks/useMatching';
import { useUpcomingSessions, type SessionListItem } from '@/hooks/useSessions';
import { useAuthStore } from '@/store/auth.store';
import type { Cohort } from '@/types';

interface Priority {
  alert?: boolean;
  eyebrow: string;
  title: string;
  body: string;
  action: string;
  to: string;
}

function getPriority(
  cohorts: Cohort[],
  requestStatus?: string,
  nextSession?: SessionListItem
): Priority {
  if (nextSession) {
    const subject = nextSession.subjectName?.trim();
    return {
      eyebrow: 'Next class',
      title: subject ? `${subject} is next on your schedule` : 'Your next class is coming up',
      body: [
        nextSession.tutorName,
        formatLabel(nextSession.format),
        formatSessionWindow(nextSession.scheduledStart, nextSession.scheduledEnd),
      ]
        .filter(Boolean)
        .join(' \u00b7 '),
      action: 'Review next class',
      to: ROUTES.STUDENT_UPCOMING_CLASSES,
    };
  }

  const pendingPayment = cohorts.some(
    (cohort) => cohort.status === 'PENDING_PAYMENT' || cohort.membershipStatus === 'PENDING_PAYMENT'
  );
  if (pendingPayment) {
    return {
      eyebrow: 'Next step',
      title: 'Review your payment status',
      body: 'Your arrangement is waiting on its payment step. Check the current status and available action.',
      action: 'View payments',
      to: ROUTES.PAYMENTS,
    };
  }

  const active = cohorts.some(
    (cohort) => cohort.status === 'ACTIVE' && cohort.membershipStatus === 'ACTIVE'
  );
  if (active) {
    return {
      eyebrow: 'Your learning',
      title: 'Your learning space',
      body: 'Explore your schedule and class materials in My learning.',
      action: 'Go to My learning',
      to: ROUTES.STUDENT_UPCOMING_CLASSES,
    };
  }

  if (requestStatus && requestStatus !== 'CANCELLED') {
    return {
      eyebrow: 'Tutor matching',
      title:
        requestStatus === 'MATCHED'
          ? 'Your match has an update'
          : 'Your matching request is in progress',
      body: 'Review the latest match and current arrangement status before taking the next step.',
      action: 'View request status',
      to: ROUTES.STUDENT_GROUP_STATUS,
    };
  }

  if (cohorts.length > 0) {
    return {
      eyebrow: 'Tutor matching',
      title: 'Your arrangement is being prepared',
      body: 'Follow the current arrangement status for updates from Akew.',
      action: 'View arrangement status',
      to: ROUTES.STUDENT_GROUP_STATUS,
    };
  }

  return {
    eyebrow: 'Start learning',
    title: 'Find the right tutor for you',
    body: 'Choose a tutor or request help finding a match for your learning preferences.',
    action: 'Find a tutor',
    to: ROUTES.STUDENT_FIND_TUTOR,
  };
}

function PriorityCard({ priority }: { priority: Priority }) {
  return (
    <section
      role={priority.alert ? 'alert' : undefined}
      className="lesson-feature overflow-hidden rounded-2xl text-white"
    >
      <LessonArt />
      <div className="lesson-copy px-5 py-6 sm:px-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[.12em] text-teal-50 uppercase">
          {priority.eyebrow === 'Next class' ? <Video size={15} /> : <BookOpen size={15} />}
          {priority.eyebrow}
        </span>
        <h2 className="mt-3 text-2xl leading-tight font-extrabold [overflow-wrap:anywhere] sm:text-[1.75rem]">
          {priority.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/90">{priority.body}</p>
        <Link
          to={priority.to}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FF8875] px-4 text-sm font-bold text-[#003B46] hover:bg-[#ffa393] focus-visible:outline-white"
        >
          {priority.action}
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function QuickLinks() {
  const items = [
    {
      label: 'My learning',
      detail: 'Schedule and class materials',
      to: ROUTES.STUDENT_UPCOMING_CLASSES,
      icon: BookOpen,
      color: 'dark:text-blue-400',
    },
    {
      label: 'Find a tutor',
      detail: 'Explore your learning options',
      to: ROUTES.STUDENT_FIND_TUTOR,
      icon: Search,
      color: 'dark:text-sky-400',
    },
    {
      label: 'Assessments & progress',
      detail: 'Review your learning feedback',
      to: ROUTES.STUDENT_PROGRESS,
      icon: ChartNoAxesCombined,
      color: 'dark:text-violet-300',
    },
  ];

  return (
    <section aria-labelledby="quick-links-heading" className="space-y-3">
      <h2 id="quick-links-heading" className="text-lg font-bold">
        Quick links
      </h2>
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="group flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card p-3 transition hover:-translate-y-0.5 hover:border-[#087F83]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
          >
            <span
              className={
                'grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7F3F2] text-[#087F83] dark:size-6 dark:bg-transparent ' +
                item.color
              }
            >
              <item.icon size={20} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{item.label}</span>
              <span className="block text-xs text-muted-foreground">{item.detail}</span>
            </span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="text-xs text-muted-foreground transition group-hover:translate-x-1 group-hover:text-[#087F83]"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

function StudentHome() {
  const sessions = useUpcomingSessions({ upcoming: true, limit: 100 });
  const cohorts = useMyCohorts();
  const requests = useMyMatchRequests();
  const matchRequest = requests.data?.requests[0];
  const requestError = requests.isError && requests.error?.response?.status !== 404;
  const isLoading = sessions.isLoading || cohorts.isLoading || requests.isLoading;
  const isError = sessions.isError || cohorts.isError || requestError;
  const payment = useNextPaymentDue();
  const paused = payment.data?.items.some((item) => item.status === 'PAUSED');
  const otherNotice = payment.data?.items.some(
    (item) => item.status !== 'PAUSED' && item.status !== 'OK'
  );
  const activeCohort = cohorts.data?.cohorts.find((item) => item.membershipStatus === 'ACTIVE');
  const now = new Date();
  const greeting =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const priority: Priority = paused
    ? {
        alert: true,
        eyebrow: 'Payment needed',
        title: 'Your classes are paused',
        body: 'Review your outstanding payment to resume learning.',
        action: 'Go to payments',
        to: ROUTES.PAYMENTS,
      }
    : getPriority(cohorts.data?.cohorts ?? [], matchRequest?.status, sessions.data?.sessions[0]);

  if (isError) {
    return (
      <section className="rounded-m border border-border bg-card p-5 sm:p-8" role="alert">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Student overview
        </p>
        <h1 className="mt-2 text-2xl font-bold">We couldn&apos;t load your overview</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Check your connection and try again. Your existing learning pages are still available from
          the navigation.
        </p>
        <button
          type="button"
          className="mt-4 min-h-11 rounded-pill border border-border px-4 text-sm font-semibold hover:bg-muted"
          onClick={() => {
            void sessions.refetch();
            void cohorts.refetch();
            if (requestError) void requests.refetch();
          }}
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.7rem] leading-tight font-extrabold sm:text-3xl">{greeting}!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}{' '}
          &middot; Your learning space
        </p>
      </div>
      {(!paused || isLoading || otherNotice) && <PaymentDueBanner />}
      <AttendancePrompts />
      {isLoading ? (
        <div className="space-y-4" aria-label="Loading your overview">
          <div className="h-40 animate-pulse rounded-m bg-muted" />
          <div className="h-28 animate-pulse rounded-m bg-muted" />
        </div>
      ) : (
        <LearningOverview
          hero={<PriorityCard priority={priority} />}
          links={<QuickLinks />}
          cohortId={activeCohort?.cohortId}
          sessions={sessions.data?.sessions ?? []}
          total={sessions.data?.total ?? 0}
        />
      )}
    </div>
  );
}

export default function RoleHomePage() {
  const role = useAuthStore((state) => state.user?.role);
  if (role === 'STUDENT') return <StudentHome />;

  if (role === 'PARENT') return <FamilyDashboard />;
  if (role === 'TUTOR') return <TutorDashboard />;
  return null;
}
