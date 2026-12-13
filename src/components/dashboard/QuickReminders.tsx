// Quick Reminders (spec 05.3): open reminders, overdue first, then nearest.
// The ONLY place reminders live: add, tick done and delete all happen here.
// [NOMO-DECISION] D-010: reminders are their own records (/api/reminders), not
// notes. They never show in Notes, Recent Notes, the Notes count or note search.
// [NOMO-CHANGEPOINT] Phase 6: the calendar also shows these reminders (read-only view).
import { useState, type FormEvent } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { useCreateReminder, useDeleteReminder, useReminders, useToggleReminder } from '../../hooks/useReminders';
import { QUICK_REMINDERS_LIMIT, REMINDER_TEXT_MAX } from '../../config/nomo';
import { daysFromToday, friendlyDate, parseDateInput } from '../../lib/dates';
import { ApiError } from '../../lib/apiClient';
import StatusMessage from '../ui/StatusMessage';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import DateInput from '../notes/DateInput';
import styles from './widgets.module.css';

/** Inline "new reminder" form: text + date (mmddyy or picker). */
function AddReminderForm({ onDone }: { onDone: () => void }) {
  const create = useCreateReminder();
  const [text, setText] = useState('');
  const [dateText, setDateText] = useState('');
  const [error, setError] = useState<{ text?: string; date?: string; general?: string }>({});
  // [NOMO-SECURITY] One clientId per form, so a double tap can't create two reminders.
  const [clientId] = useState(() => crypto.randomUUID());

  function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    const date = parseDateInput(dateText);
    const next: typeof error = {};
    if (!trimmed) next.text = 'Write what to remember.';
    if (!date) next.date = dateText.trim() ? "That date isn't valid. Try 120826." : 'Pick a date.';
    setError(next);
    if (next.text || !date) return;

    create.mutate(
      { text: trimmed, date, clientId },
      {
        onSuccess: onDone,
        onError: (err) => {
          const f = err instanceof ApiError ? err.fields : undefined;
          setError({ text: f?.text, date: f?.date, general: f ? undefined : err.message });
        },
      },
    );
  }

  return (
    <form className={styles.addForm} onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onDone()}>
      <input
        className={styles.addInput}
        placeholder="Buy her cheesecake"
        aria-label="Reminder"
        value={text}
        maxLength={REMINDER_TEXT_MAX}
        onChange={(e) => setText(e.target.value)}
        aria-invalid={!!error.text || undefined}
        autoFocus
      />
      {error.text && <p className={styles.addError} role="alert">{error.text}</p>}
      <DateInput value={dateText} onChange={setDateText} error={error.date} label="Reminder date" />
      {error.general && <p className={styles.addError} role="alert">Couldn't save: {error.general}</p>}
      <div className={styles.addActions}>
        <Button variant="ghost" size="sm" onClick={onDone}>Cancel</Button>
        <Button variant="primary" size="sm" type="submit" loading={create.isPending}>Save reminder</Button>
      </div>
    </form>
  );
}

export default function QuickReminders() {
  const { data: reminders, isLoading, isError, error, refetch } = useReminders(QUICK_REMINDERS_LIMIT);
  const toggle = useToggleReminder();
  const remove = useDeleteReminder();
  const [adding, setAdding] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <Bell size={15} className={styles.panelIcon} aria-hidden="true" />
          Quick Reminders
        </h2>
        {!adding && (
          <button type="button" className={`${styles.panelLink} ${styles.panelLinkArrow} ${styles.linkButton}`} onClick={() => setAdding(true)}>
            <Plus size={13} aria-hidden="true" /> Add
          </button>
        )}
      </div>

      {adding && <AddReminderForm onDone={() => setAdding(false)} />}

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading reminders…" compact />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load reminders" hint={error.message} onRetry={() => refetch()} compact />
      ) : !reminders?.length ? (
        !adding && (
          <div className={styles.empty}>
            <Bell size={34} className={styles.emptyIcon} aria-hidden="true" />
            <p className={styles.emptyText}>No reminders</p>
            <p className={styles.emptyHint}>Add one and it shows here until you tick it done</p>
            <button type="button" className={`${styles.emptyAction} ${styles.linkButton}`} onClick={() => setAdding(true)}>
              Add a reminder
            </button>
          </div>
        )
      ) : (
        <ul className={styles.list}>
          {reminders.map((r) => {
            const urgent = daysFromToday(r.date) <= 1;
            const busy = (toggle.isPending && toggle.variables?.id === r.id)
              || (remove.isPending && remove.variables === r.id);

            if (confirmId === r.id) {
              return (
                <li key={r.id}>
                  <div className={`${styles.row} ${styles.confirmRow}`} role="alertdialog" aria-label={`Delete ${r.text}?`}>
                    <span className={styles.confirmText}>Delete “{r.text}”?</span>
                    <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)} disabled={busy}>Cancel</Button>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={busy}
                      onClick={() => remove.mutate(r.id, { onSuccess: () => setConfirmId(null) })}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              );
            }

            return (
              <li key={r.id}>
                <div className={styles.row}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={busy}
                    disabled={busy}
                    onChange={() => toggle.mutate({ id: r.id, completed: true })}
                    aria-label={`Mark done: ${r.text}`}
                  />
                  <div className={styles.rowBody}>
                    <span className={styles.rowTitle}>{r.text}</span>
                    <span className={urgent ? `${styles.rowMeta} ${styles.rowMetaUrgent}` : styles.rowMeta}>
                      {friendlyDate(r.date)}
                    </span>
                  </div>
                  <IconButton icon={Trash2} size="sm" label={`Delete reminder: ${r.text}`} onClick={() => setConfirmId(r.id)} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {toggle.isError && <p className={styles.inlineError} role="alert">Couldn't update: {toggle.error.message}</p>}
      {remove.isError && <p className={styles.inlineError} role="alert">Couldn't delete: {remove.error.message}</p>}
    </div>
  );
}
