import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ChevronLeft, ChevronRight, MessagesSquare } from 'lucide-react';
import ConversationState from './ConversationState';
import MessageComposer from './MessageComposer';
import { ROUTES } from '@/constants';
import { roleDefaultRoute } from '@/lib/roleDefaultRoute';
import { useMessages, useThread } from '@/hooks/useMessaging';
import { useAuthStore } from '@/store/auth.store';
import type { Message } from '@/types';

const ROLE_LABEL = { STUDENT: 'Student', PARENT: 'Parent', TUTOR: 'Tutor' } as const;
const SENDER_COLORS = [
  'text-blue-700 dark:text-blue-300',
  'text-emerald-700 dark:text-emerald-300',
  'text-amber-800 dark:text-amber-300',
  'text-violet-700 dark:text-violet-300',
  'text-rose-700 dark:text-rose-300',
  'text-teal-700 dark:text-teal-300',
];

function senderColor(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SENDER_COLORS[h % SENDER_COLORS.length];
}

const dateLabel = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const timeLabel = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

function Bubble({
  message,
  mine,
  group,
  day,
}: {
  message: Message;
  mine: boolean;
  group: boolean;
  day?: string;
}) {
  const name = mine
    ? 'You'
    : message.senderName?.trim() || ROLE_LABEL[message.senderRole] || 'Participant';
  return (
    <li
      className={
        'flex flex-col gap-1 ' +
        (mine ? 'items-end text-teal-100' : 'items-start ' + senderColor(message.senderId))
      }
    >
      {day && (
        <div className="my-2 flex w-full items-center gap-3 text-[11px] font-medium text-muted-foreground before:flex-1 before:border-t before:border-border after:flex-1 after:border-t after:border-border">
          {day}
        </div>
      )}
      <div
        className={
          'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 max-w-[88%] rounded-2xl px-3.5 py-2.5 [overflow-wrap:anywhere] sm:max-w-[80%] ' +
          (mine ? 'rounded-br-sm bg-[#003b46] dark:bg-[#086066]' : 'rounded-bl-sm bg-muted')
        }
      >
        {group && <p className="mb-1 text-xs font-bold">{name}</p>}
        <p
          dir="auto"
          className={
            'whitespace-pre-wrap text-sm leading-relaxed ' +
            (mine ? 'text-white' : 'text-foreground')
          }
        >
          {message.body}
        </p>
        <time
          className={
            'mt-1 block text-right text-[11px] ' +
            (mine ? 'text-teal-100' : 'text-muted-foreground')
          }
          dateTime={message.createdAt}
        >
          {timeLabel.format(new Date(message.createdAt))}
        </time>
      </div>
    </li>
  );
}

export default function MessageThreadView({ cohortId }: { cohortId: string }) {
  const [page, setPage] = useState(1);
  const [readingFrom, setReadingFrom] = useState<string | null>(null);
  const log = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const thread = useThread(cohortId);
  const denied = thread.error?.response?.status === 403;
  const messages = useMessages(denied ? '' : cohortId, page);
  const rows = messages.data?.messages ?? [];
  const last = rows.at(-1)?.id;
  const totalPages = messages.data
    ? Math.max(1, Math.ceil(messages.data.total / messages.data.limit))
    : 1;
  const following = readingFrom === null;
  // Recheck access on entry before showing cached history. Background polls stay unobtrusive.
  const loading =
    thread.isLoading ||
    messages.isLoading ||
    thread.isFetchedAfterMount === false ||
    messages.isFetchedAfterMount === false;

  // The server orders pages oldest first. Follow the last page until the reader scrolls up.
  if (!loading && !denied && !thread.isError && !messages.isError && following && page < totalPages)
    setPage(totalPages);
  useLayoutEffect(() => {
    const list = log.current;
    if (!list || !following) return;
    const keepLatestVisible = () => {
      list.scrollTop = list.scrollHeight;
    };
    keepLatestVisible();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(keepLatestVisible);
    observer.observe(list);
    return () => observer.disconnect();
  }, [following, last, page, loading, thread.isError, messages.isError]);

  function latest() {
    setReadingFrom(null);
    setPage(totalPages);
  }

  if (denied || messages.error?.response?.status === 403) {
    return (
      <ConversationState
        title="Messaging is not available for this class yet."
        action={
          <button onClick={() => navigate(user ? roleDefaultRoute(user.role) : ROUTES.LANDING)}>
            Back to dashboard
          </button>
        }
      />
    );
  }
  const failed = thread.isError || messages.isError || !thread.data || !messages.data;
  return (
    <>
      {loading ? (
        <ConversationState title="Loading messages…" loading />
      ) : failed ? (
        <ConversationState
          title="We couldn’t load this conversation."
          action={
            <button
              onClick={() => {
                if (thread.isError) void thread.refetch();
                if (messages.isError) void messages.refetch();
              }}
            >
              Try again
            </button>
          }
        />
      ) : !rows.length ? (
        <ConversationState
          title="No messages yet."
          detail={
            thread.data?.status === 'ACTIVE'
              ? 'Start the conversation with a message below.'
              : undefined
          }
          illustration={<MessagesSquare className="mb-2 text-[var(--dashboard-link)]" size={40} />}
        />
      ) : (
        <>
          <div className="relative min-h-0 flex-1">
            <ul
              role="log"
              aria-label="Conversation history"
              tabIndex={0}
              ref={log}
              onScroll={(e) => {
                const list = e.currentTarget;
                if (list.scrollHeight - list.clientHeight - list.scrollTop > 40)
                  setReadingFrom((previous) => previous ?? last ?? null);
                else if (page === totalPages) setReadingFrom(null);
              }}
              className="h-full space-y-3 overflow-y-auto overscroll-contain px-3 py-4 outline-offset-[-3px] sm:px-5"
            >
              {rows.map((message, index) => {
                const day = dateLabel.format(new Date(message.createdAt));
                const first =
                  index === 0 || day !== dateLabel.format(new Date(rows[index - 1].createdAt));
                return (
                  <Bubble
                    key={message.id}
                    message={message}
                    mine={message.senderId === user?.id}
                    group={thread.data?.format !== 'ONE_TO_ONE'}
                    day={first ? day : undefined}
                  />
                );
              })}
              {!following && page < totalPages && <li aria-hidden="true" className="h-10" />}
            </ul>
            {!following && (page < totalPages || last !== readingFrom) && (
              <button
                type="button"
                onClick={latest}
                className="absolute bottom-2 left-1/2 flex min-h-10 -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border bg-card px-4 text-xs font-semibold text-[var(--dashboard-link)] shadow-md hover:bg-muted"
              >
                <ArrowDown size={16} />
                {page === totalPages ? 'New messages' : 'Latest messages'}
              </button>
            )}
          </div>
          {totalPages > 1 && (
            <div className="flex shrink-0 items-center justify-center gap-2 border-t py-1 text-xs font-medium text-muted-foreground">
              <button
                aria-label="Previous"
                disabled={page === 1}
                onClick={() => {
                  setReadingFrom(last ?? '');
                  setPage(page - 1);
                }}
                className="grid size-10 place-items-center rounded-xl hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                aria-label="Next"
                disabled={page === totalPages}
                onClick={() => {
                  if (page + 1 === totalPages) latest();
                  else setPage(page + 1);
                }}
                className="grid size-10 place-items-center rounded-xl hover:bg-muted disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
      {thread.data && !thread.isError && (
        <div className="shrink-0" hidden={loading || failed}>
          <MessageComposer cohortId={cohortId} threadStatus={thread.data.status} onSent={latest} />
        </div>
      )}
    </>
  );
}
