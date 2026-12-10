// [NOMO-UI] Label + input + error message, wired for screen readers.
// Put the input as the child and give it id={id} and aria-describedby={describedBy(id)}.
import { type ReactNode } from 'react';
import styles from './ui.module.css';

interface Props {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Live character counter, e.g. { used: 120, max: 280 }. */
  count?: { used: number; max: number };
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean;
  children: ReactNode;
}

export const describedBy = (id: string) => `${id}-help`;

export default function FormField({ id, label, error, hint, count, hideLabel, children }: Props) {
  const over = count ? count.used > count.max : false;
  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={hideLabel ? styles.srOnly : styles.label}>{label}</label>
        {count && (
          <span className={over ? `${styles.counter} ${styles.counterOver}` : styles.counter}>
            {count.used.toLocaleString()} / {count.max.toLocaleString()}
          </span>
        )}
      </div>
      {children}
      <div id={describedBy(id)} aria-live="polite">
        {error ? <p className={styles.error}>{error}</p> : hint ? <p className={styles.hint}>{hint}</p> : null}
      </div>
    </div>
  );
}

/** Class for inputs and textareas; adds the red border when there is an error. */
export function inputClass(error?: string, extra = ''): string {
  return [styles.input, error ? styles.inputInvalid : '', extra].join(' ');
}
