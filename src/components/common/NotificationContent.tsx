import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CreditCard,
  Megaphone,
  MessagesSquare,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { notificationText, notificationDay } from '@/lib/notificationText';
import type { AppNotification } from '@/types';

function appearance(type: string) {
  if (type === 'NEW_MESSAGE')
    return { Icon: MessagesSquare, color: 'bg-[#e4f5f2] text-[#087578] dark:text-teal-300' };
  if (/PAYMENT|REFUND|PAYOUT/.test(type))
    return { Icon: CreditCard, color: 'bg-emerald-50 text-emerald-700 dark:text-emerald-300' };
  if (/CLASS|SESSION|ATTENDANCE|RESCHEDULE|MAKEUP/.test(type))
    return { Icon: CalendarDays, color: 'bg-[#fff0eb] text-[#bf513e] dark:text-[#ff9f8f]' };
  if (/BADGE|ACHIEVEMENT|CHALLENGE|STREAK/.test(type))
    return { Icon: Award, color: 'bg-amber-50 text-amber-700 dark:text-amber-300' };
  if (/ASSESSMENT|QUIZ|RECORDING|LIBRARY/.test(type))
    return { Icon: BookOpen, color: 'bg-violet-50 text-violet-700 dark:text-violet-300' };
  if (/MATCH|GUARDIAN|COHORT|FORMAT_SWITCH/.test(type))
    return { Icon: UsersRound, color: 'bg-blue-50 text-blue-700 dark:text-blue-300' };
  if (/VERIFICATION|COMPLAINT|REVIEW/.test(type))
    return { Icon: ShieldCheck, color: 'bg-indigo-50 text-indigo-700 dark:text-indigo-300' };
  return {
    Icon: type === 'ANNOUNCEMENT' ? Megaphone : Bell,
    color: 'bg-[#e4f5f2] text-[#087578] dark:text-teal-300',
  };
}

const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export default function NotificationContent({
  notice,
  compact = false,
}: {
  notice: AppNotification;
  compact?: boolean;
}) {
  const { Icon, color } = appearance(notice.type);
  const { title, body } = notificationText(notice);
  const unread = notice.readAt === null;
  return (
    <>
      <span
        aria-hidden="true"
        className={
          'grid shrink-0 place-items-center rounded-xl dark:bg-transparent ' +
          (compact ? 'size-9 dark:size-6 ' : 'size-9 sm:size-11 dark:size-6 sm:dark:size-7 ') +
          color
        }
      >
        <Icon size={compact ? 18 : 21} strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span
          className={
            'flex items-baseline gap-2 text-sm leading-snug ' +
            (unread ? 'font-bold' : 'font-semibold') +
            (compact ? '' : ' sm:text-[15px]')
          }
        >
          <span>{title}</span>
          {unread && !compact && (
            <span
              aria-label="Unread"
              className="size-2 shrink-0 self-center rounded-full bg-[#ed7262] dark:bg-[#ff9586]"
            />
          )}
        </span>
        {body && (
          <span
            className={
              'mt-1 block whitespace-pre-line text-muted-foreground ' +
              (compact ? 'line-clamp-2 text-xs' : 'text-[13px] leading-relaxed sm:text-sm')
            }
          >
            {body}
          </span>
        )}
        <time
          dateTime={notice.createdAt}
          className={'mt-1.5 block text-muted-foreground ' + (compact ? 'text-[11px]' : 'text-xs')}
        >
          {compact && notificationDay(notice.createdAt) + ' · '}
          {clock.format(new Date(notice.createdAt))}
        </time>
      </span>
    </>
  );
}
