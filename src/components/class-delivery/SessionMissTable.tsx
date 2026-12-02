import { Link } from 'react-router-dom';
import type { SessionMiss } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { ROUTES } from '@/constants';
import { formatSessionWindow } from '@/utils/sessionTime';

const recordedDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export interface SessionMissTableProps {
  misses: SessionMiss[];
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  showTutor?: boolean;
  onSelectTutor?: (id: string, name?: string | null) => void;
}

export default function SessionMissTable({
  misses,
  page,
  limit,
  total,
  onPageChange,
  isLoading,
  showTutor,
  onSelectTutor,
}: SessionMissTableProps) {
  if (isLoading) return <div>Loading...</div>;
  if (misses.length === 0) return <EmptyState message="No session misses found." />;

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Class</TableHead>
              {showTutor && <TableHead>Tutor</TableHead>}
              <TableHead>Caused by</TableHead>
              <TableHead>Miss type</TableHead>
              <TableHead>Make-up</TableHead>
              <TableHead>Recorded at</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {misses.map((miss) => (
              <TableRow key={miss.id}>
                <TableCell>
                  {showTutor ? (
                    <span className="font-medium">{miss.subjectName || 'Class details'}</span>
                  ) : (
                    <Link
                      className="font-medium underline underline-offset-4"
                      to={ROUTES.TUTOR_CONDUCT_CLASS.replace(':sessionId', miss.sessionId)}
                    >
                      {miss.subjectName || 'Class details'}
                    </Link>
                  )}
                  {miss.scheduledStart && (
                    <p className="text-muted-foreground">
                      {formatSessionWindow(
                        miss.scheduledStart,
                        miss.scheduledEnd ?? miss.scheduledStart
                      )}
                    </p>
                  )}
                </TableCell>
                {showTutor && (
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectTutor?.(miss.tutorId, miss.tutorName)}
                    >
                      {miss.tutorName || 'View tutor’s misses'}
                    </Button>
                  </TableCell>
                )}
                <TableCell>
                  <StatusBadge status={miss.causedBy} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={miss.missType} />
                </TableCell>
                <TableCell>{miss.makeupSessionId ? 'Queued' : 'None'}</TableCell>
                <TableCell>{recordedDate.format(new Date(miss.createdAt))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end gap-3 text-sm">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </Button>
        <span>
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
