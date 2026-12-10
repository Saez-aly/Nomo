// Dated updates ("replies") under a note. They live only here — never in the
// all-entries list. Each can be deleted after a confirm.
// [NOMO-TODO] Editing a reply needs its own revision history (spec 10.1).
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useNoteReplies, useDeleteReply } from '../../hooks/useNotes';
import { formatDateTime } from '../../lib/dates';
import StatusMessage from '../ui/StatusMessage';
import IconButton from '../ui/IconButton';
import Button from '../ui/Button';
import ReplyComposer from './ReplyComposer';
import styles from './notes.module.css';

export default function ReplyThread({ noteId }: { noteId: string }) {
  const { data: replies, isLoading, isError, error, refetch } = useNoteReplies(noteId);
  const remove = useDeleteReply(noteId);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <section className={styles.section} aria-label="Updates">
      {!!replies?.length && <h2 className={styles.sectionTitle}>Updates</h2>}

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading updates…" compact />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load updates" hint={error.message} onRetry={() => refetch()} compact />
      ) : !!replies?.length && (
        <ol className={styles.thread}>
          {replies.map((r) => (
            <li key={r.id} className={styles.reply}>
              <div className={styles.replyHead}>
                <time className={styles.replyDate} dateTime={r.createdAt}>{formatDateTime(r.createdAt)}</time>
                {confirmId === r.id ? (
                  <span className={styles.replyConfirm}>
                    Delete this update?
                    <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>Cancel</Button>
                    <Button size="sm" variant="danger" loading={remove.isPending}
                      onClick={() => remove.mutate(r.id, { onSuccess: () => setConfirmId(null) })}>
                      Delete
                    </Button>
                  </span>
                ) : (
                  <IconButton icon={Trash2} label="Delete this update" size="sm" onClick={() => { remove.reset(); setConfirmId(r.id); }} />
                )}
              </div>
              <p className={styles.replyBody}>{r.body}</p>
              {remove.isError && confirmId === r.id && (
                <p className={styles.replyConfirm} role="alert">Couldn't delete: {remove.error.message}</p>
              )}
            </li>
          ))}
        </ol>
      )}

      <ReplyComposer noteId={noteId} />
    </section>
  );
}
