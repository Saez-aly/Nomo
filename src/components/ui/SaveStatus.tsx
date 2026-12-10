// [NOMO-UI] "Saving…" / "Saved ✓" / "Not saved" indicator.
// [NOMO-OFFLINE] Phase 11: add 'pending' (queued offline) and 'syncing' states.
// Spec 17.5: show "Saved" only after the server has confirmed.
import { Check, Loader2, AlertCircle } from 'lucide-react';
import styles from './ui.module.css';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export default function SaveStatus({ state }: { state: SaveState }) {
  if (state === 'idle') return <span className={styles.saveStatus} aria-live="polite" />;
  if (state === 'saving') {
    return (
      <span className={styles.saveStatus} aria-live="polite">
        <Loader2 size={13} className={styles.spin} aria-hidden="true" /> Saving…
      </span>
    );
  }
  if (state === 'saved') {
    return (
      <span className={`${styles.saveStatus} ${styles.saveStatusSaved}`} aria-live="polite">
        <Check size={13} aria-hidden="true" /> Saved
      </span>
    );
  }
  return (
    <span className={`${styles.saveStatus} ${styles.saveStatusError}`} aria-live="polite">
      <AlertCircle size={13} aria-hidden="true" /> Not saved
    </span>
  );
}
