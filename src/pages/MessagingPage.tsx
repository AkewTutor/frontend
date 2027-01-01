import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Flag,
  MessagesSquare,
  Search,
  UserRound,
  UsersRound,
} from 'lucide-react';
import ConversationState from '@/components/messaging/ConversationState';
import MessageThreadView from '@/components/messaging/MessageThreadView';
import { ROUTES } from '@/constants';
import { useMyCohorts } from '@/hooks/useCohort';
import { useUpcomingSessions, type SessionListItem } from '@/hooks/useSessions';
import { useAuthStore } from '@/store/auth.store';
import type { Cohort, CohortFormat } from '@/types';

const FORMAT_LABEL: Record<CohortFormat, string> = {
  ONE_TO_ONE: '1-to-1',
  ONE_TO_THREE: '1-to-3 group',
  ONE_TO_FIVE: '1-to-5 group',
};
const panel =
  'flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_3px_12px_#003b4605]';

function ConversationArt() {
  return (
    <svg viewBox="0 0 156 112" className="mb-3 w-36" fill="none" aria-hidden="true">
      <circle cx="78" cy="56" r="52" fill="#087f83" opacity=".09" />
      <g transform="rotate(-8 62 47)">
        <path
          d="M36 19h55q14 0 14 14v25q0 14-14 14H58L38 86V72q-15 0-15-14V33q0-14 13-14"
          fill="#087f83"
        />
        <path d="M40 39h46M40 51h24" stroke="#effffe" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform="rotate(8 106 74)">
        <path
          d="M87 53h37q11 0 11 11v18q0 10-10 10v10l-16-10H87q-11 0-11-10V64q0-11 11-11"
          fill="#ff8875"
        />
        {[94, 106, 118].map((cx, index) => (
          <circle
            className="[transform-box:fill-box] motion-safe:animate-bounce"
            style={{ animationDelay: index * 140 + 'ms', animationIterationCount: 3 }}
            key={cx}
            cx={cx}
            cy="73"
            r="3"
            fill="#003b46"
          />
        ))}
      </g>
      <path
        d="M126 17v16m-8-8h16M16 75v10m-5-5h10"
        stroke="#ff8875"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

// The cohort list has no subject names. Only use the caller's own matching scheduled sessions.
function ScheduledInbox({ cohorts }: { cohorts: Cohort[] }) {
  const schedule = useUpcomingSessions({ upcoming: true, limit: 100 });
  return <Inbox cohorts={cohorts} sessions={schedule.isError ? [] : schedule.data?.sessions} />;
}

function Inbox({ cohorts, sessions = [] }: { cohorts: Cohort[]; sessions?: SessionListItem[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const back = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const multiple = cohorts.length > 1;
  const classes = cohorts.map(({ cohortId, format }, index) => {
    const session = sessions.find((row) => row.cohortId === cohortId);
    const title =
      session?.subjectName?.trim() || (multiple ? 'Class ' + (index + 1) : 'Class conversation');
    const time =
      session &&
      new Date(session.scheduledStart).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    return {
      cohortId,
      title,
      format: FORMAT_LABEL[format],
      time,
      icon: format === 'ONE_TO_ONE' ? UserRound : UsersRound,
    };
  });
  const current = multiple ? classes.find((row) => row.cohortId === selected) : classes[0];
  const visible = classes.filter((row) =>
    (row.title + ' ' + row.format).toLowerCase().includes(query.trim().toLowerCase())
  );
  function close() {
    setSelected(null);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return (
    <div
      className={
        'grid min-h-0 flex-1 grid-rows-1 gap-4 ' +
        (multiple ? 'sm:grid-cols-[minmax(238px,29%)_minmax(0,1fr)]' : '')
      }
    >
      {multiple && (
        <aside aria-label="Inbox" className={panel + (current ? ' hidden sm:flex' : '')}>
          <div className="p-4 pb-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Inbox</h2>
              <span className="text-xs text-muted-foreground">{classes.length} classes</span>
            </div>
            <label className="flex h-11 items-center gap-2 rounded-xl border px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-teal-600">
              <Search size={17} className="shrink-0" />
              <input
                type="search"
                aria-label="Search classes"
                placeholder="Search classes"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none"
              />
            </label>
          </div>
          <ul className="min-h-0 space-y-1 overflow-y-auto p-2.5">
            {visible.map(({ cohortId, title, format, time, icon: Icon }) => (
              <li key={cohortId}>
                <button
                  type="button"
                  aria-pressed={current?.cohortId === cohortId}
                  onClick={(e) => {
                    trigger.current = e.currentTarget;
                    setSelected(cohortId);
                    requestAnimationFrame(() => back.current?.focus());
                  }}
                  className="flex min-h-16 w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-3 text-left motion-safe:transition-colors hover:bg-muted aria-pressed:border-[#8ccdc9] aria-pressed:bg-[#e6f5f3] dark:aria-pressed:border-teal-600 dark:aria-pressed:bg-teal-950"
                >
                  <span
                    className={
                      'grid size-10 shrink-0 place-items-center rounded-full dark:bg-transparent ' +
                      (Icon === UserRound
                        ? 'bg-[#e0f3f1] text-[#087578] dark:text-teal-300'
                        : 'bg-[#f1eafa] text-[#7553b8] dark:text-violet-300')
                    }
                  >
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-sm">{title}</strong>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{format}</span>
                    {time && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        Next · {time}
                      </span>
                    )}
                  </span>
                  <ChevronRight className="shrink-0 text-muted-foreground" size={16} />
                </button>
              </li>
            ))}
            {!visible.length && (
              <li className="p-3 text-center text-sm text-muted-foreground" role="status">
                No matching classes
              </li>
            )}
          </ul>
        </aside>
      )}
      <section
        aria-label="Class conversation"
        className={panel + (!current ? ' hidden sm:flex' : '')}
      >
        {current ? (
          <>
            <div className="flex min-h-[72px] shrink-0 items-center gap-2 border-b px-3 py-3 sm:px-4">
              {multiple && (
                <button
                  type="button"
                  ref={back}
                  onClick={close}
                  aria-label="Back to conversations"
                  title="Back to conversations"
                  className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-muted"
                >
                  <ArrowLeft size={19} />
                </button>
              )}
              <current.icon className="shrink-0 text-[var(--dashboard-link)]" size={23} />
              <div className="min-w-0 pl-1">
                <h2 className="truncate font-bold sm:text-lg" title={current.title}>
                  {current.title}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {current.format}
                  {current.time && !multiple ? ' · Next ' + current.time : ''}
                </p>
              </div>
            </div>
            <MessageThreadView key={current.cohortId} cohortId={current.cohortId} />
          </>
        ) : (
          <ConversationState
            title="Choose a conversation"
            detail="Select a class from your inbox to read or send messages."
            illustration={<ConversationArt />}
          />
        )}
      </section>
    </div>
  );
}

export default function MessagingPage() {
  const role = useAuthStore((s) => s.user?.role);
  const cohorts = useMyCohorts();
  const all = cohorts.data?.cohorts ?? [];
  const pending =
    role === 'STUDENT' &&
    all.some((c) => c.membershipStatus === 'PENDING_PAYMENT' || c.status === 'PENDING_PAYMENT');
  const active = all.filter(
    (c) =>
      c.status === 'ACTIVE' &&
      c.membershipStatus !== 'PENDING_PAYMENT' &&
      c.membershipStatus !== 'ENDED'
  );
  const participant = role === 'STUDENT' || role === 'TUTOR';
  return (
    <div
      className={
        'mx-auto flex h-[calc(100dvh-6rem)] min-h-[400px] flex-col gap-3 sm:h-[calc(100dvh-7rem)] sm:gap-5 lg:h-[calc(100dvh-7.5rem)] ' +
        (active.length > 1 ? 'max-w-[1250px]' : 'max-w-[960px]')
      }
    >
      <header className="flex shrink-0 items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Messages</h1>
        <Link
          to={ROUTES.COMPLAINTS}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-3 text-xs font-semibold hover:bg-muted sm:text-sm"
          aria-label="Report a concern"
        >
          <Flag className="text-[#c1503f] dark:text-[#ff9988]" size={16} />
          <span>
            Report<span className="hidden sm:inline"> a concern</span>
          </span>
        </Link>
      </header>
      {cohorts.isLoading || cohorts.isError || !cohorts.data || !active.length ? (
        <section className={panel + ' flex-1'}>
          {cohorts.isLoading ? (
            <ConversationState title="Loading…" loading />
          ) : cohorts.isError || !cohorts.data ? (
            <ConversationState
              title="We couldn’t load your conversations."
              action={<button onClick={() => cohorts.refetch()}>Try again</button>}
            />
          ) : pending ? (
            <ConversationState
              title="Messaging opens after payment"
              detail="Once payment is confirmed and your class is active, you can message your tutor."
              action={<Link to={ROUTES.PAYMENTS}>View payments</Link>}
            />
          ) : (
            <ConversationState
              title={role === 'PARENT' ? 'No class conversations' : 'You have no active class yet.'}
              detail={
                role === 'PARENT'
                  ? 'Class conversations are shared between enrolled students and their tutor.'
                  : 'Your conversations will appear here when a class is active.'
              }
              illustration={
                <MessagesSquare size={40} className="mb-2 text-[var(--dashboard-link)]" />
              }
              action={
                role === 'STUDENT' && <Link to={ROUTES.STUDENT_FIND_TUTOR}>Find a tutor</Link>
              }
            />
          )}
        </section>
      ) : participant ? (
        <ScheduledInbox cohorts={active} />
      ) : (
        <Inbox cohorts={active} />
      )}
    </div>
  );
}
