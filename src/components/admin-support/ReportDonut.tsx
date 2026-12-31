import { useState } from 'react';

export default function ReportDonut<K extends string>({
  keys,
  labels,
  counts,
  selected,
  onSelect,
  noun,
}: {
  keys: K[];
  labels: Record<K, { label: string; color: string }>;
  counts: Record<K, number>;
  selected: K | '';
  onSelect: (type: K | '') => void;
  noun: string;
}) {
  const [hover, setHover] = useState<K | ''>('');
  const total = keys.reduce((sum, key) => sum + counts[key], 0);
  if (!total) return null;
  const focus = hover || selected;
  const value = focus ? counts[focus] : total;
  const slices = keys.map((type, index) => {
    const count = counts[type];
    const offset = keys.slice(0, index).reduce((sum, key) => sum + counts[key], 0);
    return {
      type,
      ...labels[type],
      count,
      share: (100 * count) / total,
      offset: (100 * offset) / total,
    };
  });
  function choose(type: K) {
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
          aria-label={'Show all ' + noun}
          className="absolute inset-[20%] flex flex-col items-center justify-center rounded-full hover:bg-muted"
        >
          <strong className="text-2xl font-extrabold tabular-nums">{value.toLocaleString()}</strong>
          <span className="text-xs text-muted-foreground">
            {focus
              ? ((value / total) * 100).toLocaleString(undefined, { maximumFractionDigits: 1 }) +
                '% of total'
              : 'Total ' + noun}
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
