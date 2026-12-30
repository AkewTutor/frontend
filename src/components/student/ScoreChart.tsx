import { useState } from 'react';
import { ChartSpline } from 'lucide-react';

import { byMonth, type Score } from './scores';
export default function ScoreChart({
  emptyMessage = 'Your progress chart will appear after your first graded quiz.',
  scores,
  loading,
  error,
}: {
  emptyMessage?: string;
  scores: Score[];
  loading: boolean;
  error: boolean;
}) {
  const [monthly, setMonthly] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const points = (monthly ? byMonth(scores) : scores).slice(-5);
  const x = (i: number) => (points.length === 1 ? 50 : 5 + (i * 90) / (points.length - 1));
  const line = points.map((p, i) => x(i) + ',' + (100 - p.value)).join(' ');
  const current = points[focus ?? points.length - 1] ?? points.at(-1);
  return (
    <section className="overview-panel">
      <div className="panel-heading flex-wrap">
        <h2>Assessment progress</h2>
        {scores.length > 0 && (
          <div className="flex rounded-lg border p-0.5">
            {['Recent', 'Months'].map((label, i) => (
              <button
                key={label}
                aria-pressed={monthly === !!i}
                className="rounded-md px-2.5 py-2 text-xs font-semibold text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
                onClick={() => {
                  setMonthly(!!i);
                  setFocus(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {!current ? (
        <div className="mt-4 grid min-h-36 place-content-center justify-items-center gap-3 rounded-xl bg-muted p-4 text-center text-sm text-muted-foreground">
          <ChartSpline size={30} className="text-[var(--dashboard-link)]" />
          {loading
            ? 'Loading scores...'
            : error
              ? 'Scores are unavailable right now.'
              : emptyMessage}
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-center gap-3">
            <strong className="text-3xl tracking-tight">{Math.round(current.value)}%</strong>
            <span className="text-xs text-muted-foreground">
              {current.title} &middot;{' '}
              {monthly
                ? 'Monthly average'
                : current.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="relative mt-8 mr-2 mb-9 ml-11 h-40 sm:h-48">
            {[0, 25, 50, 75, 100].map((mark) => (
              <div
                key={mark}
                className="absolute w-full border-t border-dashed"
                style={{ bottom: mark + '%' }}
              >
                <span className="absolute right-full mr-2 whitespace-nowrap -translate-y-1/2 text-xs text-muted-foreground">
                  {mark}%
                </span>
              </div>
            ))}
            <svg
              className="absolute size-full overflow-visible"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="score-fill" x2="0" y2="1">
                  <stop stopColor="#087F83" stopOpacity=".24" />
                  <stop offset="1" stopColor="#087F83" stopOpacity=".02" />
                </linearGradient>
              </defs>
              {points.length > 1 && (
                <>
                  <polygon points={'5,100 ' + line + ' 95,100'} fill="url(#score-fill)" />
                  <polyline
                    points={line}
                    fill="none"
                    stroke="var(--dashboard-link)"
                    strokeWidth="4"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                  />
                </>
              )}
            </svg>
            {points.map((point, i) => (
              <div key={i} className="absolute h-full" style={{ left: x(i) + '%' }}>
                <button
                  aria-label={point.title + ' ' + Math.round(point.value) + '%'}
                  onMouseEnter={() => setFocus(i)}
                  onFocus={() => setFocus(i)}
                  onClick={() => setFocus(i)}
                  style={{ bottom: point.value + '%' }}
                  className="absolute grid size-10 -translate-x-1/2 translate-y-1/2 place-items-center rounded-full"
                >
                  <span className="size-3 rounded-full border-2 border-card bg-[var(--dashboard-link)]" />
                </button>
                <span className="absolute top-full mt-3 -translate-x-1/2 whitespace-nowrap text-[11px] text-muted-foreground">
                  {monthly
                    ? point.title.split(' ')[0]
                    : 'Quiz ' + (scores.length - points.length + i + 1)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
