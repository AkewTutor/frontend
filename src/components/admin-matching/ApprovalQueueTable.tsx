import { Fragment, useState } from 'react';

import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { MatchingQueueItem } from '@/types';

interface ApprovalQueueTableProps {
  items: MatchingQueueItem[];
  onApprove: (cohortId: string) => void;
  onReject: (cohortId: string, reason: string) => void;
}

const humanize = (text: string) => text.replace(/_/g, ' ').toLowerCase();

export default function ApprovalQueueTable({
  items,
  onApprove,
  onReject,
}: ApprovalQueueTableProps) {
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  if (items.length === 0) {
    return <EmptyState message="The approval queue is clear." />;
  }

  const closeReject = () => {
    setRejectingId(null);
    setReason('');
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Student</TableHead>
          <TableHead>Tutor</TableHead>
          <TableHead>Format</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          // Overdue is read straight from the server flag (staleApproval.job.ts); never computed here.
          const overdue = item.adminOverdueNotifiedAt !== null;
          const rejecting = rejectingId === item.cohortId;
          const expanded = expandedId === item.cohortId;
          const studentNames = item.students?.length
            ? item.students.map((s) => s.name).join(', ')
            : `${item.studentIds.length} student(s)`;
          return (
            <Fragment key={item.cohortId}>
              <TableRow data-overdue={overdue} className={overdue ? 'bg-danger/10' : undefined}>
                <TableCell>{studentNames}</TableCell>
                <TableCell>{item.tutorName ?? item.tutorEmail ?? item.tutorId}</TableCell>
                <TableCell className="capitalize">{humanize(item.format)}</TableCell>
                <TableCell>
                  <StatusBadge status={overdue ? 'OVERDUE' : 'PENDING'} />
                </TableCell>
                <TableCell>
                  {rejecting ? (
                    <div className="flex flex-col gap-2">
                      <Input
                        aria-label="Rejection reason"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="destructive"
                          disabled={reason.trim() === ''}
                          onClick={() => {
                            onReject(item.cohortId, reason.trim());
                            closeReject();
                          }}
                        >
                          Confirm reject
                        </Button>
                        <Button variant="secondary" onClick={closeReject}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => onApprove(item.cohortId)}>Approve</Button>
                      <Button variant="secondary" onClick={() => setRejectingId(item.cohortId)}>
                        Reject
                      </Button>
                      <Button
                        variant="outline"
                        aria-expanded={expanded}
                        onClick={() => setExpandedId(expanded ? null : item.cohortId)}
                      >
                        {expanded ? 'Hide details' : 'View details'}
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
              {expanded && (
                <TableRow>
                  <TableCell colSpan={5} className="bg-muted/40">
                    <dl className="grid gap-x-6 gap-y-1 text-s sm:grid-cols-2">
                      <div>
                        <dt className="font-semibold">Path</dt>
                        <dd>{item.path}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold">Subject</dt>
                        <dd>{item.subjectName ?? '—'}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold">Tutor email</dt>
                        <dd>{item.tutorEmail ?? '—'}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold">Requested</dt>
                        <dd>{new Date(item.createdAt).toLocaleString()}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="font-semibold">Students</dt>
                        <dd>
                          {(item.students ?? []).map((s) => (
                            <p key={s.id}>
                              {s.name}
                              {s.grade != null ? `, grade ${s.grade}` : ''}
                              {s.email ? ` (${s.email})` : ''}
                            </p>
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
