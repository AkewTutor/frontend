import { faMedal } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import EmptyState from '@/components/common/EmptyState';
import { badgeIcon } from '@/components/gamification/badgeIcons';
import { Card, CardContent } from '@/components/ui/card';
import type { Badge } from '@/types';

export default function BadgeGrid({ badges }: { badges: Badge[] }) {
  if (badges.length === 0) {
    return (
      <EmptyState
        icon={faMedal}
        message="No badges earned yet. Badges recognize milestones such as completing your first class, building a streak, and finishing challenges."
      />
    );
  }

  return (
    <ul className="grid gap-space-md sm:grid-cols-2 lg:grid-cols-3">
      {badges.map((badge) => (
        <li key={badge.badgeId}>
          <Card className="h-full">
            <CardContent className="flex flex-col gap-1 p-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dcfce7] text-[#16a34a]"
                >
                  <FontAwesomeIcon icon={badgeIcon(badge.name)} />
                </span>
                <p className="font-semibold">{badge.name}</p>
              </div>
              <p className="text-s text-muted-foreground">{badge.description}</p>
              <p className="text-s text-muted-foreground">
                Earned {new Date(badge.earnedAt).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
