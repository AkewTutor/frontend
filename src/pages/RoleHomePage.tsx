import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBookOpen,
  faChartLine,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons';

import AttendancePrompts from '@/components/class-delivery/AttendancePrompts';
import SessionCard from '@/components/class-delivery/SessionCard';
import { ChevronRight, CalendarDays, Clock3 } from 'lucide-react';
import PaymentDueBanner from '@/components/payments/PaymentDueBanner';
import { ROUTES } from '@/constants';
import { useMyCohorts } from '@/hooks/useCohort';
import { useMyMatchRequests } from '@/hooks/useMatching';
import { useUpcomingSessions } from '@/hooks/useSessions';
import { useAuthStore } from '@/store/auth.store';
import type { Cohort } from '@/types';

interface Priority {
  eyebrow: string;
  title: string;
  body: string;
  action: string;
  to: string;
}

function getPriority(
  cohorts: Cohort[],
  requestStatus?: string,
  nextSession?: { subjectName?: string | null }
): Priority {
  if (nextSession) {
    const subject = nextSession.subjectName?.trim();
    return {
      eyebrow: 'Next class',
      title: subject ? `${subject} is next on your schedule` : 'Your next class is coming up',
      body: 'Review the class time and joining details in your learning hub.',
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
      title: 'Your learning arrangement is ready',
      body: 'Open your learning hub to see your confirmed schedule and class materials.',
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
    <section className="relative overflow-hidden rounded-m bg-[#003B46] px-5 py-6 text-white shadow-card sm:px-8 sm:py-7">
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-8 size-48 rounded-full border border-white/10 sm:size-60"
      />
      <div
        aria-hidden="true"
        className="absolute -top-7 right-1 size-32 rounded-full border border-white/10 sm:size-44"
      />
      <div className="relative max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">
          {priority.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl leading-tight font-bold sm:text-3xl">{priority.title}</h1>
        <p className="mt-2 max-w-xl text-sm text-white/80">{priority.body}</p>
        <Link
          to={priority.to}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-pill bg-[#FF8875] px-5 text-sm font-semibold text-[#003B46] transition hover:bg-[#ff9b8b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {priority.action} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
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
      icon: faBookOpen,
    },
    {
      label: 'Find a tutor',
      detail: 'Explore your learning options',
      to: ROUTES.STUDENT_FIND_TUTOR,
      icon: faMagnifyingGlass,
    },
    {
      label: 'Assessments & progress',
      detail: 'Review your learning feedback',
      to: ROUTES.STUDENT_PROGRESS,
      icon: faChartLine,
    },
  ];

  return (
    <section aria-labelledby="quick-links-heading" className="space-y-3">
      <h2 id="quick-links-heading" className="text-lg font-bold">
        Quick links
      </h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {items.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="group flex min-h-16 items-center gap-3 rounded-m border border-border bg-card p-3 transition hover:-translate-y-0.5 hover:border-[#087F83]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7F3F2] text-[#087F83]">
              <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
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
  const sessions = useUpcomingSessions({ upcoming: true, limit: 3 });
  const cohorts = useMyCohorts();
  const requests = useMyMatchRequests();
  const matchRequest = requests.data?.requests[0];
  const requestError = requests.isError && requests.error?.response?.status !== 404;
  const isLoading = sessions.isLoading || cohorts.isLoading || requests.isLoading;
  const isError = sessions.isError || cohorts.isError || requestError;
  const priority = getPriority(
    cohorts.data?.cohorts ?? [],
    matchRequest?.status,
    sessions.data?.sessions[0]
  );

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
      <PaymentDueBanner />
      <AttendancePrompts />
      {isLoading ? (
        <div className="space-y-4" aria-label="Loading your overview">
          <div className="h-40 animate-pulse rounded-m bg-muted" />
          <div className="h-28 animate-pulse rounded-m bg-muted" />
        </div>
      ) : (
        <>
          <PriorityCard priority={priority} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <section aria-labelledby="home-schedule-heading" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="home-schedule-heading" className="text-lg font-bold">
                  Upcoming classes
                </h2>
                <Link
                  to={ROUTES.STUDENT_UPCOMING_CLASSES}
                  className="inline-flex min-h-10 items-center gap-1 lg:min-h-7 text-sm font-semibold text-[#087F83] hover:underline dark:text-teal-300"
                >
                  View schedule <ChevronRight size={16} aria-hidden="true" />
                </Link>
              </div>
              {sessions.data?.sessions.length ? (
                <div className="space-y-3">
                  {sessions.data.sessions.map((session, index) => (
                    <SessionCard key={session.id} session={session} overview isNext={index === 0} />
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[212px] flex-col items-center justify-center gap-5 rounded-m border border-border bg-card px-5 py-7 text-center sm:flex-row sm:gap-8 sm:text-left">
                  <div
                    aria-hidden="true"
                    className="relative grid size-24 shrink-0 place-items-center rounded-full bg-[#e6f5f3] dark:bg-teal-950"
                  >
                    <CalendarDays
                      size={58}
                      strokeWidth={1.6}
                      className="-rotate-6 fill-white text-[#087F83]"
                    />
                    <Clock3
                      size={34}
                      strokeWidth={2}
                      className="absolute bottom-3 right-2 rounded-full bg-[#ff8875] p-1 text-[#003B46] ring-4 ring-[#e6f5f3] dark:ring-teal-950"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold">No upcoming classes yet</h3>
                    <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted-foreground">
                      When a class is confirmed, you&apos;ll see the time and tutor here.
                    </p>
                  </div>
                </div>
              )}
            </section>
            <QuickLinks />
          </div>
        </>
      )}
    </div>
  );
}

export default function RoleHomePage() {
  const role = useAuthStore((state) => state.user?.role);
  if (role === 'STUDENT') return <StudentHome />;

  // Parent and tutor home work has not started yet; keep their existing landing state unchanged.
  return <div className="p-6">RoleHomePage (placeholder)</div>;
}
