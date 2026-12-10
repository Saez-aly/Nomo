// "Add a dated update" box under a note. Text only for now (D-009): the small
// arrow (or Ctrl/Cmd+Enter) posts it; X clears and closes the box.
// [NOMO-OFFLINE] Phase 11: queue the reply when offline and show it as pending.
import { useId, useState } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { useAddReply } from '../../hooks/useNotes';
import { NOTE_LIMITS } from '../../config/nomo';
import { ApiError } from '../../lib/apiClient';
import IconButton from '../ui/IconButton';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import styles from './notes.module.css';

export default function ReplyComposer({ noteId }: { noteId: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const add = useAddReply(noteId);

  const fieldError = add.error instanceof ApiError ? add.error.fields?.body : undefined;
  const generalError = add.error && !fieldError ? add.error.message : undefined;

  function close() { setText(''); add.reset(); setOpen(false); }

  function send() {
    if (!text.trim() || add.isPending) return;
    add.mutate(text, { onSuccess: () => setText('') });
  }

  if (!open) {
    return (
      <button type="button" className={`${styles.card} ${styles.composerOpen}`} onClick={() => setOpen(true)}>
        Add a dated update…
      </button>
    );
  }

  return (
    <div className={`${styles.card} ${styles.composer}`}>
      <FormField id={id} label="Update" hideLabel error={fieldError ?? generalError}
        count={text.length > NOTE_LIMITS.reply * 0.8 ? { used: text.length, max: NOTE_LIMITS.reply } : undefined}>
        <textarea
          id={id}
          className={inputClass(undefined, styles.composerInput)}
          placeholder="What happened next? It's saved with today's date."
          value={text}
          autoFocus
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); }
            if (e.key === 'Escape') { e.preventDefault(); close(); }
          }}
          aria-describedby={describedBy(id)}
        />
      </FormField>
      <div className={styles.toolbar}>
        <IconButton icon={X} label="Close update box" size="sm" onClick={close} />
        <span className={styles.toolbarSpacer} />
        <IconButton icon={ArrowUp} label={add.isPending ? 'Posting…' : 'Post update'} className={styles.sendBtn}
          onClick={send} disabled={!text.trim() || add.isPending} />
      </div>
    </div>
  );
}
