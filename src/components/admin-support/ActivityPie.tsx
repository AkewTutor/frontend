import { useState } from 'react';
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
  const [hover, setHover] = useState<ActivityEventType | ''>('');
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
  const focus = hover || selected;
  const value = focus ? counts[focus] : total;
  const slices = categories.map((type, index) => {
    const count = counts[type];
    const offset = categories.slice(0, index).reduce((sum, key) => sum + counts[key], 0);
    return {
      type,
      ...types[type],
      count,
      share: (100 * count) / total,
      offset: (100 * offset) / total,
    };
  });
  function choose(type: ActivityEventType) {
    onSelect(type === selected ? '' : type);
  }
  return (
    <div className="activity-pie" onMouseLeave={() => setHover('')}>
      <div className="relative mx-auto aspect-square w-full max-w-48">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
          {slices
            .filter((s) => s.count)
            .map(({ type, label, color, share, offset, count }) => {
              const gap = share === 100 ? 0 : Math.min(0.55, share * 0.1);
              return (
                <circle
                  key={type}
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  pathLength="100"
                  stroke={color}
                  strokeWidth={focus === type ? 23 : 19}
                  strokeDasharray={`${share - gap} ${100 - share + gap}`}
                  strokeDashoffset={-offset - gap / 2}
                  opacity={focus && focus !== type ? 0.42 : 1}
                  className="cursor-pointer motion-safe:transition-all"
                  onClick={() => choose(type)}
                  onMouseEnter={() => setHover(type)}
                  onMouseLeave={() => setHover('')}
                >
                  <title>
                    {label} ({count})
                  </title>
                </circle>
              );
            })}
        </svg>
        <button
          type="button"
          onClick={() => onSelect('')}
          aria-label="Show all events"
          className="absolute inset-[20%] flex flex-col items-center justify-center rounded-full hover:bg-muted"
        >
          <strong className="text-2xl font-extrabold tabular-nums">{value.toLocaleString()}</strong>
          <span className="text-xs text-muted-foreground">
            {focus
              ? ((value / total) * 100).toLocaleString(undefined, { maximumFractionDigits: 1 }) +
                '% of total'
              : 'Total events'}
          </span>
        </button>
      </div>
      <div>
        {slices.map(({ type, label, color, count }) => (
          <button
            key={type}
            type="button"
            aria-label={label + ' ' + count.toLocaleString()}
            aria-pressed={type === selected}
            onMouseEnter={() => setHover(type)}
            onMouseLeave={() => setHover('')}
            onClick={() => choose(type)}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm hover:bg-muted aria-pressed:bg-muted aria-pressed:font-bold"
          >
            <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
            {label}
            <strong className="ml-auto tabular-nums">{count.toLocaleString()}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}
