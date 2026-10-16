import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { useSession, useProvideLink, useMarkCompleted } from '@/hooks/useSessions';
import { useUploadRecording } from '@/hooks/useRecordings';
import RecordingIndicatorBanner from '@/components/class-delivery/RecordingIndicatorBanner';
import TutorAttendanceSection from '@/components/class-delivery/TutorAttendanceSection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function apiMessage(error: unknown, fallback: string): string {
  return (error as AxiosError<{ message?: string }> | null)?.response?.data?.message ?? fallback;
}

/** Jitsi links must be full web addresses; anything else is rejected before it is sent. */
function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Minutes before the start from which the link can be added or changed (matches the API). */
const LINK_WINDOW_MINUTES = 30;

/** Public Jitsi needs no API: any unused room name is a new room. */
function newJitsiRoomUrl(sessionId?: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `https://meet.jit.si/AKEWTutor-${(sessionId ?? '').slice(0, 4)}-${random}`;
}

export default function ConductClassPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { data: session, isLoading, isError } = useSession(sessionId || '');
  const { mutate: provideLink, isPending: providing } = useProvideLink();
  const { mutate: markComplete, isPending: completing } = useMarkCompleted();
  const { mutate: uploadRecording, isPending: uploading } = useUploadRecording();

  const [jitsiUrl, setJitsiUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (isLoading) return <div data-testid="loading">Loading...</div>;
  if (isError || !session) return <div>Error loading session</div>;

  const isStarted = now >= new Date(session.scheduledStart).getTime();
  const showBanner = isStarted && !['MISSING', 'ESCALATED'].includes(session.recordingStatus);
  const canComplete = now >= new Date(session.scheduledEnd).getTime();
  const opensAt = new Date(session.scheduledStart).getTime() - LINK_WINDOW_MINUTES * 60_000;
  const windowOpen = now >= opensAt;
  const hasLink = !!session.jitsiLinkUrl;
  const noLinkEnded = !hasLink && canComplete;
  const showForm = !hasLink || editing;
  const formLocked = !windowOpen || (hasLink && isStarted);

  const submitLink = () => {
    if (!sessionId) return;
    const value = jitsiUrl.trim();
    if (!isWebUrl(value)) {
      setLinkError(
        'Enter a full link starting with https://, for example https://meet.jit.si/my-class'
      );
      return;
    }
    setLinkError(null);
    provideLink(
      { sessionId, jitsiLinkUrl: value },
      {
        onSuccess: () => {
          setEditing(false);
          setJitsiUrl('');
          toast.success('Link saved. Your students can now join.');
        },
        onError: (error) =>
          toast.error(apiMessage(error, 'Could not save the link. Please try again.')),
      }
    );
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <h1 className="text-2xl font-bold">Conduct Class</h1>
      <RecordingIndicatorBanner visible={showBanner} />

      {noLinkEnded ? (
        <div role="alert" className="max-w-sm rounded-md border border-danger p-4 text-danger">
          No link was submitted for this class, so it can't be marked completed.
        </div>
      ) : showForm ? (
        <form
          noValidate
          className="flex max-w-sm flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            submitLink();
          }}
        >
          <div>
            <Label htmlFor="jitsiLink">Jitsi Link</Label>
            <Input
              id="jitsiLink"
              value={jitsiUrl}
              aria-invalid={linkError ? true : undefined}
              aria-describedby={linkError ? 'jitsiLink-error' : undefined}
              onChange={(e) => {
                setJitsiUrl(e.target.value);
                if (linkError) setLinkError(null);
              }}
              placeholder="https://meet.jit.si/..."
              disabled={formLocked}
            />
            {!windowOpen && (
              <p className="mt-1 text-s">
                You can add the link from{' '}
                {new Date(opensAt).toLocaleString([], {
                  weekday: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                ({LINK_WINDOW_MINUTES} minutes before the class starts).
              </p>
            )}
            {linkError && (
              <p id="jitsiLink-error" role="alert" className="mt-1 text-s text-danger">
                {linkError}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={providing || !jitsiUrl || formLocked}>
              Save Jitsi link
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={formLocked}
              onClick={() => {
                setJitsiUrl(newJitsiRoomUrl(sessionId));
                setLinkError(null);
              }}
            >
              Create a room for me
            </Button>
            {editing && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setJitsiUrl('');
                  setLinkError(null);
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <p>
            Link:{' '}
            <a
              href={session.jitsiLinkUrl ?? undefined}
              target="_blank"
              onClick={async (e) => {
                e.preventDefault();
                const popup = window.open('', '_blank');
                try {
                  const res = await api.post<{ jitsiLinkUrl: string }>(
                    `/sessions/${session.id}/join`
                  );
                  if (popup) popup.location.href = res.data.jitsiLinkUrl;
                } catch (error) {
                  popup?.close();
                  toast.error(apiMessage(error, 'Could not join the class. Please try again.'));
                }
              }}
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              {session.jitsiLinkUrl}
            </a>
          </p>
          {windowOpen && !isStarted && (
            <Button
              variant="secondary"
              className="w-fit"
              onClick={() => {
                setJitsiUrl(session.jitsiLinkUrl ?? '');
                setEditing(true);
              }}
            >
              Change link
            </Button>
          )}
          <Button
            variant="secondary"
            className="w-fit"
            disabled={!canComplete || completing}
            onClick={() =>
              sessionId &&
              markComplete(
                { sessionId },
                {
                  onSuccess: () => toast.success('Class marked as completed.'),
                  onError: (error) =>
                    toast.error(
                      apiMessage(error, 'Could not complete the class. Please try again.')
                    ),
                }
              )
            }
          >
            Mark session completed
          </Button>
        </div>
      )}

      {canComplete && (
        <TutorAttendanceSection
          sessionId={sessionId ?? ''}
          plannedMinutes={Math.round(
            (new Date(session.scheduledEnd).getTime() -
              new Date(session.scheduledStart).getTime()) /
              60000
          )}
        />
      )}

      {hasLink && (
        <div className="mt-8 max-w-sm border-t pt-4">
          <h3 className="mb-2 text-lg font-semibold">Manual Recording Upload</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (sessionId && file)
                uploadRecording(
                  { sessionId, file },
                  {
                    onSuccess: () => toast.success('Recording uploaded.'),
                    onError: (error) =>
                      toast.error(apiMessage(error, 'Upload failed. Please try again.')),
                  }
                );
            }}
            className="flex flex-col gap-2"
          >
            <Input
              type="file"
              accept="video/mp4,video/webm"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <Button type="submit" disabled={uploading || !file}>
              Upload
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
