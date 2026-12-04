import { faLock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { Card, CardContent } from '@/components/ui/card';
import type { CatalogBadge } from '@/hooks/useGamification';

export default function LockedBadges({ badges }: { badges: CatalogBadge[] }) {
  if (badges.length === 0) return null;

  return (
    <section className="flex flex-col gap-space-md" aria-labelledby="locked-badges-heading">
      <h2 id="locked-badges-heading" className="text-m font-semibold">
        Locked badges
      </h2>
      <ul className="grid gap-space-md sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((badge) => (
          <li key={badge.badgeId}>
            <Card className="h-full opacity-70">
              <CardContent className="flex flex-col gap-1 p-4">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e5e7eb] text-[#6b7280]"
                  >
                    <FontAwesomeIcon icon={faLock} />
                  </span>
                  <p className="font-semibold">{badge.name}</p>
                </div>
                <p className="text-s text-muted-foreground">{badge.criteria}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
