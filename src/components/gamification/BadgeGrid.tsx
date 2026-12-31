import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { LockKeyhole } from 'lucide-react';
import { badgeIcon } from './badgeIcons';
import type { Badge } from '@/types';
import type { CatalogBadge } from '@/hooks/useGamification';

const earnedColors = [
  'bg-[#e2f5f2] text-[#00797a] dark:text-[#72ded8]',
  'bg-[#fff0e9] text-[#c44b30] dark:text-[#ff9a86]',
  'bg-[#f0ecff] text-[#7250ce] dark:text-[#baa5ff]',
  'bg-[#fff3d5] text-[#a46405] dark:text-[#ffd170]',
];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

export default function BadgeGrid({ badges }: { badges: (Badge | CatalogBadge)[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-3">
      {badges.map((badge, index) => {
        const locked = 'criteria' in badge && !badge.earned;
        return (
          <li
            key={badge.badgeId}
            className={
              'flex min-w-0 flex-col items-start gap-2 rounded-xl border p-4 [overflow-wrap:anywhere] motion-safe:transition-colors ' +
              (locked ? 'bg-muted/35' : 'bg-card hover:border-[#50aaa8]')
            }
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className={
                  'grid size-10 shrink-0 place-items-center rounded-xl text-xl dark:size-8 dark:bg-transparent ' +
                  (locked ? 'text-muted-foreground' : earnedColors[index % earnedColors.length])
                }
              >
                <FontAwesomeIcon icon={badgeIcon(badge.name)} />
              </span>
              {locked ? (
                <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <LockKeyhole size={14} />
                  Locked
                </span>
              ) : (
                badge.earnedAt && (
                  <time
                    className="text-right text-xs font-medium text-[#087578] dark:text-teal-300"
                    dateTime={badge.earnedAt}
                  >
                    Earned {dateFormat.format(new Date(badge.earnedAt))}
                  </time>
                )
              )}
            </div>
            <div>
              <h3 className="text-base font-bold">{badge.name}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {locked ? badge.criteria : badge.description}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
