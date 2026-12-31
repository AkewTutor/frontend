import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, Bell, BellOff, RefreshCw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useMarkRead, useMyNotifications } from '@/hooks/useNotifications';
import { notificationPayloadLink, notificationTypeToRoute } from '@/lib/notificationTypeToRoute';
import NotificationContent from './NotificationContent';
import type { AppNotification } from '@/types';

const MAX_ITEMS = 5;
const POLL_MS = 30_000;

export default function NotificationBell({ student = false }: { student?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useMyNotifications(true, 1, {
    refetchInterval: POLL_MS,
  });
  const markRead = useMarkRead();
  const items = data?.notifications.slice(0, MAX_ITEMS) ?? [];
  const total = data?.total ?? 0;

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function focusItem(index: number) {
    const entries = ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    if (entries?.length) entries[(index + entries.length) % entries.length].focus();
  }
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const entries = Array.from(e.currentTarget.querySelectorAll('[role="menuitem"]'));
    const current = entries.indexOf(document.activeElement as Element);
    const end = e.key === 'End' || (e.key === 'ArrowUp' && current === -1);
    const index = end ? -1 : e.key === 'Home' ? 0 : current + (e.key === 'ArrowDown' ? 1 : -1);
    if (!open) setOpen(true);
    requestAnimationFrame(() => focusItem(index));
  }
  function handleSelect(n: AppNotification) {
    if (n.readAt === null) markRead.mutate(n.id);
    navigate(notificationPayloadLink(n.payload) ?? notificationTypeToRoute(n.type));
    setOpen(false);
  }

  return (
    <div ref={ref} onKeyDown={keys} className="relative">
      <button
        type="button"
        ref={button}
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        aria-description={data ? total + ' unread' : undefined}
        onClick={(e) => {
          setOpen(!open);
          if (!open && e.detail === 0) requestAnimationFrame(() => focusItem(0));
        }}
        className={
          'relative grid size-10 place-items-center rounded-xl motion-safe:transition-colors ' +
          (student ? 'hover:bg-muted aria-expanded:bg-muted' : 'hover:bg-white/10')
        }
      >
        <Bell size={20} aria-hidden="true" />
        {total > 0 && (
          <span
            data-testid="notification-badge"
            className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#ff8875] px-1 text-[11px] font-bold leading-none text-[#172e34]"
          >
            {total > 9 ? '9+' : total}
          </span>
        )}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Unread notifications"
          className="fixed top-[68px] right-3 flex max-h-[calc(100dvh-5rem)] w-[min(380px,calc(100vw-1.5rem))] origin-top-right flex-col overflow-hidden rounded-2xl border bg-card text-foreground shadow-[0_14px_50px_#002c3930] motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-150 sm:absolute sm:top-full sm:right-0 sm:mt-3"
        >
          <div className="flex items-center justify-between gap-3 border-b px-4 py-3.5">
            <span className="font-bold">Notifications</span>
            {data && !isError && (
              <span className="text-xs font-medium text-muted-foreground">{total} unread</span>
            )}
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain p-1.5">
            {isLoading ? (
              <p role="status" className="p-5 text-center text-sm">
                Loading notifications…
              </p>
            ) : isError ? (
              <div className="p-4 text-center text-sm">
                <p role="alert">Could not load notifications.</p>
                <button
                  role="menuitem"
                  className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-primary hover:bg-muted"
                  onClick={() => refetch()}
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            ) : !items.length ? (
              <p className="flex flex-col items-center gap-3 p-6 text-sm text-muted-foreground">
                <BellOff size={24} />
                No unread notifications
              </p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  role="menuitem"
                  type="button"
                  onClick={() => handleSelect(n)}
                  className="flex w-full items-start gap-3 rounded-xl p-3 text-left outline-offset-[-2px] hover:bg-muted"
                >
                  <NotificationContent notice={n} compact />
                </button>
              ))
            )}
          </div>
          <Link
            role="menuitem"
            to={ROUTES.NOTIFICATIONS}
            onClick={() => setOpen(false)}
            className="flex min-h-12 shrink-0 items-center justify-center gap-2 border-t text-sm font-semibold text-[#087578] outline-offset-[-3px] hover:bg-muted dark:text-teal-300"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
