import { ArrowRight, Activity, ChartNoAxesCombined, Search, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import CardArtMotion from '@/components/common/CardArtMotion';
import { ADMIN_NAV } from '@/components/common/navItems';
import { ROUTES } from '@/constants';
import { usePlatformHealth } from '@/hooks/useAdminReporting';

const quickLinks = ADMIN_NAV.filter((item) => item.to !== ROUTES.ADMIN_HOME);
const metrics = [
  ['openDisputes', 'Open disputes', ROUTES.ADMIN_DISPUTES + '?status=OPEN', 'text-[#bc4835]'],
  [
    'overdueMatchApprovals',
    'Overdue match approvals',
    ROUTES.ADMIN_MATCHING_QUEUE,
    'text-[#916116]',
  ],
  [
    'recordingComplianceEscalations',
    'Recording escalations',
    ROUTES.ADMIN_RECORDING_COMPLIANCE,
    'text-[#7049ac]',
  ],
  ['pendingPayoutBatches', 'Pending payout batches', ROUTES.ADMIN_PAYOUTS, 'text-[#087578]'],
] as const;

export default function AdminHomePage() {
  const { data, isLoading, isError, refetch } = usePlatformHealth();
  const [query, setQuery] = useState('');
  const links = quickLinks.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <div className="mx-auto max-w-[1150px] space-y-6 text-foreground">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Admin overview</h1>
      <section aria-label="Platform health" className="space-y-4">
        <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl bg-linear-to-r from-[#003b46] to-[#087579] p-5 text-white sm:px-7">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Activity className="text-[#93e8d6]" size={21} />
              Platform health
            </h2>
            {data && (
              <p className="mt-2 text-sm text-[#d1f1ef]">
                Updated{' '}
                {new Date(data.generatedAt).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            )}
            <Link
              to={ROUTES.ADMIN_REPORTS}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#ff8975] px-4 text-sm font-bold text-[#003b46] hover:bg-[#ffa393]"
            >
              View reports <ArrowRight size={16} />
            </Link>
          </div>
          <CardArtMotion>
            <div
              aria-hidden="true"
              className="relative mr-3 grid size-16 shrink-0 place-items-center rounded-full border border-white/30 bg-white/10 sm:mr-10 sm:size-24"
            >
              <div className="card-orbit absolute -inset-3 rounded-full border border-dashed border-white/30">
                <span className="absolute left-1/2 -top-1 size-2 rounded-full bg-[#ffad96]" />
              </div>
              <ChartNoAxesCombined className="card-spark size-1/2 text-[#aff6e5]" />
            </div>
          </CardArtMotion>
        </div>
        {isLoading && (
          <p
            role="status"
            className="rounded-xl bg-muted p-6 text-center motion-safe:animate-pulse"
          >
            Loading platform statistics&hellip;
          </p>
        )}
        {isError && (
          <div role="alert" className="rounded-xl border p-4 text-sm">
            Could not refresh platform statistics.{' '}
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex min-h-11 items-center gap-2 px-3 font-semibold text-primary underline"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}
        {data && (
          <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {metrics.map(([key, label, to, color]) => (
              <li key={key}>
                <Link
                  to={to}
                  className="flex h-full flex-col gap-2 rounded-2xl border bg-card p-3 hover:border-primary motion-safe:transition-colors"
                >
                  <span
                    className={
                      'flex items-center justify-between text-2xl font-bold dark:brightness-150 ' +
                      color
                    }
                  >
                    {data[key]}
                    <ArrowRight size={17} />
                  </span>
                  <span className="text-sm font-medium">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <nav aria-label="Admin quick links" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Admin tools</h2>
          <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary sm:w-64">
            <Search size={17} className="text-muted-foreground" />
            <input
              type="search"
              aria-label="Search admin tools"
              placeholder="Search tools"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
        </div>
        {!links.length && (
          <p role="status">
            No tools match your search.{' '}
            <button className="font-semibold text-primary underline" onClick={() => setQuery('')}>
              Clear search
            </button>
          </p>
        )}
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {links.map(({ to, label, icon: Icon, color }) => (
            <li key={to}>
              <Link
                to={to}
                className="group flex h-full items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm font-semibold hover:border-primary hover:bg-muted motion-safe:transition-colors"
              >
                <Icon
                  size={18}
                  className={color + ' shrink-0 dark:brightness-150'}
                  aria-hidden="true"
                />
                {label}
                <ArrowRight
                  size={16}
                  className="ml-auto text-muted-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
