import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  apiMessage,
  useMyAttendance,
  useSubmitTutorReport,
  type TutorAnswer,
} from '@/hooks/useAttendance';
import AttendanceOutcome from './AttendanceOutcome';

const ANSWERS: Array<{ value: TutorAnswer; label: string }> = [
  { value: 'HELD', label: 'The class was held' },
  { value: 'NOT_HELD', label: 'The class was not held' },
  { value: 'TECHNICAL', label: 'I could not hold it (technical problem)' },
];

/** Tutor's "how did it go" form for an ended class, then its outcome. Mount only once ended (#47). */
export default function TutorAttendanceSection({
  sessionId,
  plannedMinutes,
}: {
  sessionId: string;
  plannedMinutes: number;
}) {
  const { data, isLoading } = useMyAttendance(sessionId);
  const submit = useSubmitTutorReport(sessionId);
  const [answer, setAnswer] = useState<TutorAnswer>('HELD');
  const [minutes, setMinutes] = useState(String(plannedMinutes || 60));
  const [reason, setReason] = useState('');
  const [absent, setAbsent] = useState<Record<string, boolean>>({});
  const [error, setError] = useState('');

  if (isLoading || !data) return null;

  const send = () => {
    const duration = Number.parseInt(minutes, 10);
    if (answer === 'HELD' && !(duration >= 1)) {
      setError('Enter how long the class lasted, in minutes.');
      return;
    }
    if (answer !== 'HELD' && reason.trim().length < 3) {
      setError('A short reason is required.');
      return;
    }
    setError('');
    submit.mutate(
      {
        answer,
        ...(answer === 'HELD'
          ? {
              durationMinutes: duration,
              roll: (data.roster ?? []).map((r) => ({
                studentId: r.studentId,
                present: !absent[r.studentId],
              })),
            }
          : { reason: reason.trim() }),
      },
      {
        onSuccess: () => toast.success('Thanks, your answer was saved.'),
        onError: (e) => toast.error(apiMessage(e, 'Could not save your answer.')),
      }
    );
  };

  return (
    <section
      aria-label="Class attendance"
      className="mt-8 flex max-w-xl flex-col gap-3 border-t pt-4"
    >
      <h3 className="text-lg font-semibold">How did the class go?</h3>

      {data.canAnswer && (
        <div className="flex flex-col gap-3">
          {data.myAnswer && (
            <p className="text-s text-muted-foreground">
              You already answered. Saving again replaces your answer until the class is decided.
            </p>
          )}
          <div className="flex flex-col gap-1" role="radiogroup" aria-label="Class outcome">
            {ANSWERS.map((a) => (
              <label key={a.value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="attendance-answer"
                  checked={answer === a.value}
                  onChange={() => setAnswer(a.value)}
                />
                {a.label}
              </label>
            ))}
          </div>

          {answer === 'HELD' ? (
            <>
              <div className="flex flex-col gap-1">
                <Label htmlFor="att-minutes">How long did it last (minutes)?</Label>
                <Input
                  id="att-minutes"
                  type="number"
                  min={1}
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  className="max-w-32"
                />
              </div>
              {(data.roster?.length ?? 0) > 0 && (
                <fieldset className="flex flex-col gap-1">
                  <legend className="text-s font-medium">Tick anyone who was absent</legend>
                  {data.roster!.map((r) => (
                    <label key={r.studentId} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(absent[r.studentId])}
                        onChange={(e) =>
                          setAbsent((p) => ({ ...p, [r.studentId]: e.target.checked }))
                        }
                      />
                      {r.name}
                    </label>
                  ))}
                </fieldset>
              )}
            </>
          ) : (
            <div className="flex flex-col gap-1">
              <Label htmlFor="att-reason">What happened?</Label>
              <Textarea
                id="att-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-s text-destructive">
              {error}
            </p>
          )}
          <Button className="self-start" onClick={send} disabled={submit.isPending}>
            Submit answer
          </Button>
          <p className="text-s text-muted-foreground">
            Answers are accepted until {new Date(data.answerDeadline).toLocaleString()}.
          </p>
        </div>
      )}

      {!data.canAnswer && data.state === 'OPEN' && data.myAnswer && (
        <p>Your answer was saved. We are waiting for the students to confirm.</p>
      )}
      <AttendanceOutcome info={data} />
    </section>
  );
}
