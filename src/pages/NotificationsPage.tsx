import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import NotificationContent from '@/components/common/NotificationContent';
import { notificationDay } from '@/lib/notificationText';
import { useMarkRead, useMyNotifications } from '@/hooks/useNotifications';
import { notificationPayloadLink } from '@/lib/notificationTypeToRoute';
import type { AppNotification } from '@/types';

const filterStyle =
  'min-h-10 rounded-lg px-4 text-sm font-semibold text-muted-foreground motion-safe:transition-colors hover:text-foreground aria-pressed:bg-[#087578] aria-pressed:text-white dark:aria-pressed:bg-teal-800';
const pagerStyle =
  'inline-flex min-h-11 items-center gap-1 rounded-xl border bg-card px-2 text-sm font-semibold hover:bg-muted disabled:opacity-50 sm:px-4';

function NoticeRow({ notice }: { notice: AppNotification }) {
  const markRead = useMarkRead();
  const unread = notice.readAt === null;
  const destination = notificationPayloadLink(notice.payload);
  const content = <NotificationContent notice={notice} />;
  const contentStyle =
    'flex min-w-0 flex-1 items-start gap-3 px-3 py-4 text-left outline-offset-[-3px] sm:gap-4 sm:px-5 sm:py-5';
  function mark() {
    if (unread && !markRead.isPending) markRead.mutate(notice.id);
  }
  return (
    <li
      className={
        'flex items-center gap-1 ' + (unread ? 'bg-[#f2faf9] dark:bg-[#17333b]' : 'bg-card')
      }
    >
      {destination ? (
        <Link
          to={destination}
          onClick={mark}
          className={contentStyle + ' group hover:bg-black/[.025] dark:hover:bg-white/5'}
        >
          {content}
          <ChevronRight
            size={16}
            className="shrink-0 self-center text-muted-foreground motion-safe:transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      ) : unread ? (
        <button
          type="button"
          data-testid={'row-' + notice.id}
          onClick={mark}
          disabled={markRead.isPending}
          className={contentStyle + ' hover:bg-black/[.025] dark:hover:bg-white/5'}
        >
          {content}
        </button>
      ) : (
        <div className={contentStyle}>{content}</div>
      )}
      {unread && (
        <button
          type="button"
          disabled={markRead.isPending}
          onClick={mark}
          aria-label="Mark read"
          title="Mark read"
          className="mr-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#087578] hover:bg-[#dff2ef] disabled:opacity-60 sm:mr-4 sm:px-3 dark:text-teal-300 dark:hover:bg-teal-900"
        >
          {markRead.isPending ? (
            <LoaderCircle className="motion-safe:animate-spin" size={18} />
          ) : (
            <Check size={18} />
          )}
          <span className="hidden sm:inline">Mark read</span>
        </button>
      )}
    </li>
  );
}

export default function NotificationsPage() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  // Reuse the header's unread query. Its server total also covers later pages.
  const unread = useMyNotifications(true, 1);
  const { data, isLoading, isError, refetch } = useMyNotifications(unreadOnly, page);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  if (data && !isError && page > totalPages) setPage(totalPages);

  const groups = new Map<string, AppNotification[]>();
  for (const item of data?.notifications ?? []) {
    const day = notificationDay(item.createdAt);
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day)?.push(item);
  }
  function filter(value: boolean) {
    setUnreadOnly(value);
    setPage(1);
  }
  function go(next: number) {
    setPage(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView?.({ block: 'start' });
  }

  return (
    <section className="mx-auto max-w-[960px] pb-6 text-foreground">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1
          tabIndex={-1}
          ref={heading}
          className="scroll-mt-24 text-2xl font-extrabold outline-none sm:text-3xl"
        >
          Notifications
        </h1>
        <div
          role="group"
          aria-label="Filter notifications"
          className="flex w-full gap-1 rounded-xl border bg-card p-1 sm:w-auto"
        >
          <button
            type="button"
            className={filterStyle + ' flex-1'}
            aria-pressed={!unreadOnly}
            onClick={() => filter(false)}
          >
            All
          </button>
          <button
            type="button"
            className={filterStyle + ' inline-flex flex-1 items-center justify-center gap-2'}
            aria-label="Unread only"
            aria-pressed={unreadOnly}
            onClick={() => filter(true)}
          >
            Unread
            {unread.data && !unread.isError && unread.data.total > 0 && (
              <span
                className={
                  'rounded-full px-2 py-0.5 text-xs ' +
                  (unreadOnly
                    ? 'bg-white/20'
                    : 'bg-[#e0f3f1] text-[#056367] dark:bg-teal-900 dark:text-teal-100')
                }
              >
                {unread.data.total}
              </span>
            )}
          </button>
        </div>
      </header>

      {isLoading ? (
        <div role="status" className="rounded-2xl border bg-card p-5">
          <span className="sr-only">Loading notifications...</span>
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 py-5 motion-safe:animate-pulse">
              <div className="size-10 shrink-0 rounded-xl bg-muted" />
              <div className="flex-1 space-y-3">
                <div className="h-3 w-1/3 rounded bg-muted" />
                <div className="h-3 w-3/4 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <p role="alert" className="font-semibold">
            Could not load notifications.
          </p>
          <button className={pagerStyle + ' mt-4'} onClick={() => refetch()}>
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : !groups.size ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-4 py-16 text-center">
          {unreadOnly ? (
            <BellOff className="text-[#087578] dark:text-teal-300" size={38} />
          ) : (
            <Bell className="text-[#087578] dark:text-teal-300" size={38} />
          )}
          <p role="status" className="font-bold">
            {unreadOnly ? 'No unread notifications' : 'You have no notifications.'}
          </p>
          {unreadOnly ? (
            <button type="button" onClick={() => filter(false)} className={pagerStyle}>
              Show all notifications
            </button>
          ) : (
            <p className="text-sm text-muted-foreground">New updates will appear here.</p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {[...groups].map(([day, items]) => (
            <section key={day}>
              <h2 className="mb-2.5 text-base font-bold">{day}</h2>
              <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-[0_3px_12px_#003b4604]">
                {items.map((notice) => (
                  <NoticeRow key={notice.id} notice={notice} />
                ))}
              </ul>
            </section>
          ))}
          {totalPages > 1 && (
            <nav
              aria-label="Notification pages"
              className="flex items-center justify-between gap-1"
            >
              <button
                disabled={page <= 1}
                onClick={() => go(page - 1)}
                aria-label="Previous"
                className={pagerStyle}
              >
                <ChevronLeft size={17} />
                <span className="hidden sm:inline">Previous</span>
              </button>
              <span className="text-sm text-muted-foreground" aria-live="polite">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => go(page + 1)}
                aria-label="Next"
                className={pagerStyle}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight size={17} />
              </button>
            </nav>
          )}
        </div>
      )}
    </section>
  );
}
