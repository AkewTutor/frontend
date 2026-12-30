import { useState } from 'react';

import { LoaderCircle, LockKeyhole, Send } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useSendMessage } from '@/hooks/useMessaging';
import type { MessageThread } from '@/types';

const MAX_LENGTH = 2000;

interface MessageComposerProps {
  cohortId: string;
  threadStatus: MessageThread['status'];
  onSent?: () => void;
}

const DISABLED_COPY: Partial<Record<MessageThread['status'], string>> = {
  CLOSED_BY_ADMIN: 'This conversation has been closed.',
  ARCHIVED: 'This conversation is archived.',
};

export default function MessageComposer({ cohortId, threadStatus, onSent }: MessageComposerProps) {
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { mutate, isPending } = useSendMessage(cohortId);

  const disabledCopy = DISABLED_COPY[threadStatus];
  const length = body.trim().length;
  const valid = length >= 1 && body.length <= MAX_LENGTH;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid || disabledCopy || isPending) return;
    setError(null);
    mutate(body.trim(), {
      onSuccess: () => {
        setBody('');
        onSent?.();
      },
      onError: (err) =>
        setError(
          err.response?.status === 403
            ? 'Messaging is no longer available for this conversation.'
            : 'Your message could not be sent. Please try again.'
        ),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="shrink-0 border-t p-3 sm:px-5 sm:py-4">
      {disabledCopy && (
        <p role="status" className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <LockKeyhole size={16} />
          {disabledCopy}
        </p>
      )}
      <div className="flex items-end gap-2">
        <Textarea
          aria-label="Message"
          aria-describedby="message-counter"
          aria-invalid={body.length > MAX_LENGTH}
          rows={1}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (!e.repeat) e.currentTarget.form?.requestSubmit();
            }
          }}
          readOnly={isPending}
          disabled={!!disabledCopy}
          placeholder="Write a message…"
          className="min-h-11 max-h-28 min-w-0 flex-1 resize-none rounded-xl border-border bg-transparent px-3 py-2.5 focus-visible:border-teal-600 focus-visible:ring-teal-600/20 dark:bg-transparent"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!!disabledCopy || !valid || isPending}
          className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#087578] px-3 text-sm font-semibold text-white motion-safe:transition-colors hover:bg-[#005a60] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground sm:px-5"
        >
          {isPending ? (
            <LoaderCircle size={17} className="motion-safe:animate-spin" />
          ) : (
            <Send size={17} />
          )}
          <span className="hidden sm:inline">{isPending ? 'Sending…' : 'Send'}</span>
        </button>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>
          {disabledCopy ? 'Read only' : 'Text only'}
          {!disabledCopy && (
            <span className="hidden sm:inline">
              {' '}
              · Enter to send · Shift + Enter for a new line
            </span>
          )}
        </span>
        <span
          id="message-counter"
          className={body.length > MAX_LENGTH ? 'font-semibold text-red-700 dark:text-red-300' : ''}
        >
          {body.length}/{MAX_LENGTH}
        </span>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}
