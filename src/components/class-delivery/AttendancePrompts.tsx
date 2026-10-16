import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  apiMessage,
  usePendingAttendance,
  useSubmitStudentReport,
  type StudentAnswer,
} from '@/hooks/useAttendance';
import { formatSessionWindow } from '@/utils/sessionTime';

const CHOICES: Array<{ answer: StudentAnswer; label: string; variant: 'primary' | 'secondary' }> = [
  { answer: 'ATTENDED', label: 'Yes, the class took place', variant: 'primary' },
  { answer: 'TUTOR_NO_SHOW', label: 'The tutor did not show up', variant: 'secondary' },
  { answer: 'MISSED', label: 'I missed the class', variant: 'secondary' },
];

/** Student or parent: ended classes that still need an answer (#47). Renders nothing when none. */
export default function AttendancePrompts({ studentId }: { studentId?: string }) {
  const { data } = usePendingAttendance();
  const submit = useSubmitStudentReport();
  const items = (data?.sessions ?? []).filter((s) => !studentId || s.studentId === studentId);
  if (!items.length) return null;

  return (
    <section aria-label="Confirm your classes" className="flex flex-col gap-3 p-4 pb-0">
      <h2 className="text-m font-semibold">How did your class go?</h2>
      {items.map((s) => (
        <div key={`${s.id}-${s.studentId}`} className="flex flex-col gap-3 rounded-md border p-4">
          <div>
            <p className="font-semibold">{s.subjectName ?? 'Class'}</p>
            <p className="text-s text-muted-foreground">
              {formatSessionWindow(s.scheduledStart, s.scheduledEnd)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CHOICES.map((c) => (
              <Button
                key={c.answer}
                size="sm"
                variant={c.variant}
                disabled={submit.isPending}
                onClick={() =>
                  submit.mutate(
                    { sessionId: s.id, answer: c.answer, studentId: s.studentId },
                    {
                      onSuccess: () => toast.success('Thanks, your answer was saved.'),
                      onError: (e) => toast.error(apiMessage(e, 'Could not save your answer.')),
                    }
                  )
                }
              >
                {c.label}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
