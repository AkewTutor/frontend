import { ArrowUpRight, Clock3, Phone, Send } from 'lucide-react';
import SupportBanner from '@/components/support/SupportBanner';
import { useSupportContact } from '@/hooks/useComplaints';
import { useAuthStore } from '@/store/auth.store';

// Public manual contact only. Complaint submission stays on the protected route.
export default function SupportContactPage() {
  const { data, isLoading, error, refetch } = useSupportContact();
  const signedIn = useAuthStore((state) => Boolean(state.token && state.user));
  const channels = data
    ? [
        {
          label: 'Phone',
          value: data.phone,
          href: 'tel:' + data.phone,
          icon: Phone,
          external: false,
        },
        {
          label: 'Telegram',
          value: data.telegramHandle,
          href: 'https://t.me/' + data.telegramHandle.replace(/^@/, ''),
          icon: Send,
          external: true,
        },
      ]
    : [];
  return (
    <div
      className={
        'mx-auto max-w-[900px] space-y-5 text-foreground ' +
        (signedIn ? '' : 'px-4 py-8 sm:px-6 sm:py-12')
      }
    >
      <h1 className="text-2xl font-extrabold sm:text-3xl">Contact support</h1>
      <SupportBanner />
      {isLoading ? (
        <div
          role="status"
          className="grid min-h-36 place-items-center rounded-2xl border bg-card text-sm text-muted-foreground motion-safe:animate-pulse"
        >
          Loading support details&hellip;
        </div>
      ) : error || !data ? (
        <div className="rounded-2xl border bg-card p-6 text-center">
          <p role="alert">We couldn&apos;t load the support details.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 min-h-11 rounded-xl border px-5 text-sm font-bold text-primary hover:bg-muted"
          >
            Try again
          </button>
        </div>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2">
          {channels.map(({ label, value, href, icon: Icon, external }) => (
            <div
              key={label}
              className="group relative min-w-0 rounded-2xl border bg-card p-5 shadow-sm hover:border-[#087f83] motion-safe:transition-colors sm:p-6"
            >
              <dt className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
                <Icon
                  aria-hidden="true"
                  size={21}
                  className={
                    external
                      ? 'text-[#3673b4] dark:text-sky-300'
                      : 'text-[#087578] dark:text-teal-300'
                  }
                />
                {label}
                <ArrowUpRight
                  aria-hidden="true"
                  size={19}
                  className="ml-auto motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </dt>
              <dd className="mt-4 text-lg font-bold tracking-tight [overflow-wrap:anywhere] lg:text-xl">
                <a
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
                >
                  {value}
                </a>
              </dd>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border bg-card px-5 py-4 text-sm sm:col-span-2 sm:px-6">
            <dt className="flex items-center gap-3 font-semibold">
              <Clock3 size={20} className="text-[#c1503f] dark:text-[#ffad96]" />
              Support hours
            </dt>
            <dd className="text-muted-foreground [overflow-wrap:anywhere] sm:ml-auto">
              {data.hours}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
