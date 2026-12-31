import ReportDonut from './ReportDonut';
import type { ActivityEventType, ActivityHistoryPage } from '@/types';

import { categories, types } from './activityCategories';
export default function ActivityPie({
  data,
  selected,
  onSelect,
}: {
  data: ActivityHistoryPage;
  selected: ActivityEventType | '';
  onSelect: (value: ActivityEventType | '') => void;
}) {
  const { countsByType: counts, total } = data;
  if (!counts)
    return (
      <p className="py-6 text-sm text-muted-foreground">
        Breakdown unavailable. Use the event filter below.
      </p>
    );
  if (!total)
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">No events in this period.</p>
    );
  return (
    <ReportDonut
      keys={categories}
      labels={types}
      counts={counts}
      selected={selected}
      onSelect={onSelect}
      noun="events"
    />
  );
}
