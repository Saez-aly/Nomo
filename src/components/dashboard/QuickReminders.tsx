// Quick Reminders (spec 05.3): open Reminder entries, overdue first, then nearest.
// [NOMO-DECISION] D-009 (C2): the date lives on the Reminder note itself. Ticking
// the box updates that same note — there is no second reminder system.
// [NOMO-CHANGEPOINT] Phase 6: switch to the calendar service, which reads these
// same reminder notes (plus other dated records) without copying them.
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useReminders, useToggleReminder } from '../../hooks/useNotes';
import { QUICK_REMINDERS_LIMIT, REMINDER_TYPE_KEY } from '../../config/nomo';
import { daysFromToday, friendlyDate } from '../../lib/dates';
import StatusMessage from '../ui/StatusMessage';
import styles from './widgets.module.css';

export default function QuickReminders() {
  const { data: reminders, isLoading, isError, error, refetch } = useReminders(QUICK_REMINDERS_LIMIT);
  const toggle = useToggleReminder();

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <Bell size={15} className={styles.panelIcon} aria-hidden="true" />
          Quick Reminders
        </h2>
        <Link to={`/notes/new?type=${REMINDER_TYPE_KEY}`} className={styles.panelLink}>+ Add</Link>
      </div>

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading reminders…" compact />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load reminders" hint={error.message} onRetry={() => refetch()} compact />
      ) : !reminders?.length ? (
        <div className={styles.empty}>
          <Bell size={34} className={styles.emptyIcon} aria-hidden="true" />
          <p className={styles.emptyText}>No reminders</p>
          <p className={styles.emptyHint}>Your upcoming reminders will appear here</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {reminders.map((r) => {
            const date = r.eventDate as string; // reminders always have a date
            const urgent = daysFromToday(date) <= 1;
            const busy = toggle.isPending && toggle.variables?.id === r.id;
            return (
              <li key={r.id}>
                <div className={styles.row}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={busy}
                    disabled={busy}
                    onChange={() => toggle.mutate({ id: r.id, completed: true })}
                    aria-label={`Mark done: ${r.displayTitle}`}
                  />
                  <Link to={`/notes/${r.id}`} className={styles.rowLink}>
                    <span className={styles.rowTitle}>{r.displayTitle}</span>
                    <span className={urgent ? `${styles.rowMeta} ${styles.rowMetaUrgent}` : styles.rowMeta}>
                      {friendlyDate(date)}
                    </span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {toggle.isError && <p className={styles.inlineError} role="alert">Couldn't update: {toggle.error.message}</p>}
    </div>
  );
}
