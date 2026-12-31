import type { CatalogBadge } from '@/hooks/useGamification';
import BadgeGrid from './BadgeGrid';

export default function LockedBadges({ badges }: { badges: CatalogBadge[] }) {
  if (!badges.length) return null;
  return (
    <section className="space-y-3" aria-labelledby="locked-badges-heading">
      <h2 id="locked-badges-heading" className="text-base font-bold">
        Locked badges
      </h2>
      <BadgeGrid badges={badges} />
    </section>
  );
}
