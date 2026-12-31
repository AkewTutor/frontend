import { LoaderCircle, MessageCircleWarning } from 'lucide-react';
import type { ReactNode } from 'react';

export default function ConversationState({
  title,
  detail,
  loading,
  action,
  illustration,
}: {
  title: string;
  detail?: string;
  loading?: boolean;
  action?: ReactNode;
  illustration?: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto p-5 text-center">
      <div role="status" className="my-auto flex max-w-sm flex-col items-center gap-2">
        {loading ? (
          <LoaderCircle className="motion-safe:animate-spin text-[var(--dashboard-link)]" />
        ) : (
          (illustration ?? (
            <MessageCircleWarning className="mb-2 text-[var(--dashboard-link)]" size={36} />
          ))
        )}
        <p className="font-bold">{title}</p>
        {detail && <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>}
        {action && (
          <div className="mt-3 flex min-h-11 items-center rounded-xl bg-[#087578] text-sm font-semibold text-white hover:bg-[#005960] [&>*]:px-4 [&>*]:min-h-11 [&>*]:inline-flex [&>*]:items-center">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}
