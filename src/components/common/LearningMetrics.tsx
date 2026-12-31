import type { LucideIcon } from 'lucide-react';
interface Metric {
  label: string;
  value: string | number | null | undefined;
  detail: string;
  icon: LucideIcon;
  color: string;
}
export default function LearningMetrics({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {metrics.map(({ label, value, detail, color, icon: Icon }) => (
        <div className="min-w-0 rounded-2xl border bg-card p-2.5 sm:p-4" key={label}>
          <div className="flex flex-col items-start gap-2 text-xs font-semibold text-muted-foreground sm:flex-row sm:items-center">
            <span
              className={
                'grid size-8 place-items-center rounded-xl dark:bg-transparent dark:size-5 ' + color
              }
            >
              <Icon size={17} className="dark:size-5" aria-hidden="true" />
            </span>
            {label}
          </div>
          <strong className="mt-2 block text-2xl tracking-tight sm:text-3xl">
            {value ?? '\u2014'}
          </strong>
          <p
            className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-[11px] text-muted-foreground sm:text-xs"
            title={detail}
          >
            {detail}
          </p>
        </div>
      ))}
    </div>
  );
}
