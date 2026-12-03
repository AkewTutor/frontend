import { useState } from 'react';
import { Link, generatePath } from 'react-router-dom';

import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { useAdminThreads } from '@/hooks/useAdminMessaging';

export default function ConversationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useAdminThreads(page);

  if (isLoading) return <p className="p-6">Loading conversations...</p>;
  if (isError || !data) {
    return <p className="p-6">{"We couldn't load conversations. Please try again later."}</p>;
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));

  return (
    <div className="flex flex-col gap-space-md p-6">
      <h1 className="text-l font-bold">Conversations</h1>

      {data.threads.length === 0 ? (
        <p>No conversations yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.threads.map((t) => (
            <li key={t.id} className="flex flex-col gap-1 rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <span className="font-semibold">{t.subjectName ?? 'Cohort'}</span>
                <StatusBadge status={t.status} />
              </div>
              <p className="text-s">Tutor: {t.tutorName ?? 'Unknown'}</p>
              <p className="text-s">
                Students: {t.studentNames.length > 0 ? t.studentNames.join(', ') : 'None'}
              </p>
              <p className="text-s text-muted-foreground">{t.messageCount} messages</p>
              <Link
                className="underline"
                to={generatePath(ROUTES.ADMIN_MESSAGE_THREAD, { threadId: t.id })}
              >
                Review conversation
              </Link>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center gap-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span>
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
